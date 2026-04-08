const webcamVideo = document.getElementById('webcam');
const flowerVideo = document.getElementById('flowerVideo');

let targetTime = 0;
const smoothing = 0.1; // lerp 계수

// MediaPipe FaceMesh 설정
const faceMesh = new FaceMesh({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}` });
faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

// 입 벌린 정도 계산
function getMouthOpenness(landmarks){
  // 랜드마크: 13 = 상순 중앙, 14 = 하순 중앙
  const top = landmarks[13];
  const bottom = landmarks[14];
  // y 좌표 차이 (0~1)
  let openness = bottom.y - top.y;
  // 안정화
  if(openness < 0) openness = 0;
  if(openness > 0.08) openness = 0.08; // 최대값 기준
  return openness / 0.08; // 0~1 스케일
}

// 얼굴 인식 결과 처리
faceMesh.onResults(results => {
  if(results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0){
    const landmarks = results.multiFaceLandmarks[0];
    const openness = getMouthOpenness(landmarks);

    if(flowerVideo.duration){
      targetTime = openness * flowerVideo.duration;
    }
  }
});

// 웹캠 연결
const camera = new Camera(webcamVideo, {
  onFrame: async ()=>{ await faceMesh.send({ image: webcamVideo }); },
  width: 320,
  height: 240
});
camera.start();

// 부드럽게 영상 이동
function animate(){
  flowerVideo.currentTime += (targetTime - flowerVideo.currentTime) * smoothing;
  requestAnimationFrame(animate);
}
animate();