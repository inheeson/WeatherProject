const API_KEY = 'b19aa94ea8440ed7dbc6219dc64302bf'; // 여기에 본인 API 키 입력
const stoneImage = document.getElementById('stoneImage');
const ropeContainer = document.querySelector('.rope-container');
const bgEffect = document.getElementById('weather-effect');

// DOM 요소들
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');

// 1. 날씨 데이터 가져오기 (Main Logic)
async function getWeather(city) {
    try {
        // 현재 날씨 데이터 호출 [cite: 23]
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=kr`;
        const response = await fetch(url);
        
        if (!response.ok) throw new Error("도시를 찾을 수 없습니다."); // 오류 처리 [cite: 28]

        const data = await response.json();
        
        // 데이터 파싱
        const temp = data.main.temp;
        const weatherId = data.weather[0].id; // 날씨 상태 코드
        const weatherMain = data.weather[0].main;
        const weatherDesc = data.weather[0].description;
        const windSpeed = data.wind.speed;
        const lat = data.coord.lat;
        const lon = data.coord.lon;

        // UI 업데이트
        document.getElementById('locationDisplay').innerText = data.name;
        document.getElementById('temp').innerText = `${Math.round(temp)}°C`;
        document.getElementById('weatherDesc').innerText = weatherDesc;

        // 캐릭터 옷 입히기 로직 (온도 기반)
        updateStoneOutfit(temp);

        // 줄 흔들림 로직 (바람 기반)
        updateWindAnimation(windSpeed);

        // 배경 및 추천 아이템 로직 (날씨 상태 기반)
        updateBackgroundAndItems(weatherId, weatherMain);

        // 미세먼지 정보 가져오기 (좌표 필요) 
        getAirPollution(lat, lon);

        // 최근 검색어 저장 (과제 요구사항) [cite: 29]
        saveRecentSearch(city);

    } catch (error) {
        alert("에러 발생: " + error.message);
        console.error(error);
    }
}

// 2. 미세먼지 데이터 가져오기
async function getAirPollution(lat, lon) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
        const response = await fetch(url);
        const data = await response.json();
        const aqi = data.list[0].main.aqi; // 1(좋음) ~ 5(매우 나쁨)

        const dustBadge = document.getElementById('dustBadge');
        let text = '', className = '';

        // 심각도별 색상 및 텍스트 
        if (aqi <= 2) { text = '좋음'; className = 'bg-green'; }
        else if (aqi === 3) { text = '보통'; className = 'bg-yellow'; }
        else { text = '나쁨'; className = 'bg-red'; }

        dustBadge.innerText = text;
        dustBadge.className = `badge ${className}`;

    } catch (error) {
        console.error("미세먼지 정보 로드 실패", error);
    }
}

// 3. 온도별 돌멩이 패션 변경 함수
function updateStoneOutfit(temp) {
    let imgSrc = '';
    // 온도 구간별 이미지 매핑
    if (temp >= 28) {
        imgSrc = 'img/summerStone.png'; // 반팔/선글라스
    } else if (temp >= 20) {
        imgSrc = 'img/earlySummerStone.png'; // 스트라이프 티
    } else if (temp >= 10) {
        imgSrc = 'img/autumnSpringStone.png'; // 셔츠/면바지
    } else if (temp >= 0) {
        imgSrc = 'img/earlyWinterStone.png'; // 후드/청자켓
    } else {
        imgSrc = 'img/winterStone.png'; // 패딩/귀마개
    }
    stoneImage.src = imgSrc;
}

// 4. 바람세기에 따른 애니메이션 제어
function updateWindAnimation(speed) {
    ropeContainer.classList.add('swinging');
    
    // 바람이 셀수록 애니메이션 속도를 빠르게 (duration을 줄임)
    let duration = 2; // 기본 2초
    if (speed > 10) duration = 0.5; // 강풍
    else if (speed > 5) duration = 1.0; // 중풍
    else if (speed < 1) ropeContainer.classList.remove('swinging'); // 무풍

    ropeContainer.style.animationDuration = `${duration}s`;
}

// 5. 날씨 상태별 배경 및 준비물 추천 
function updateBackgroundAndItems(id, main) {
    const effectDiv = document.getElementById('weather-effect');
    const recommendText = document.getElementById('recommendation');
    
    // 초기화
    effectDiv.style.display = 'none';
    effectDiv.className = '';
    let item = '특별한 준비물 없음';

    // OpenWeatherMap Condition Codes 활용
    // 2xx: Thunderstorm, 3xx: Drizzle, 5xx: Rain
    if (id >= 200 && id <= 531) {
        effectDiv.style.display = 'block';
        effectDiv.classList.add('rainy'); // 비 배경
        item = '☔ 우산을 챙기세요!';
    } 
    // 6xx: Snow
    else if (id >= 600 && id <= 622) {
        effectDiv.style.display = 'block';
        effectDiv.classList.add('snowy'); // 눈 배경
        item = '🧤 장갑과 눈길 조심!';
    }
    // 800: Clear
    else if (id === 800) {
        item = '🕶️ 선글라스/자외선 차단제';
    }

    recommendText.innerText = item;
}

// 6. 최근 검색어 저장 (Local Storage)
function saveRecentSearch(city) {
    // 과제 요구사항 구현 부분 [cite: 29]
    // (간략하게 로직만 포함, 필요시 리스트 UI 추가 구현 가능)
    let searches = JSON.parse(localStorage.getItem('weatherSearches')) || [];
    if(!searches.includes(city)){
        searches.push(city);
        if(searches.length > 5) searches.shift();
        localStorage.setItem('weatherSearches', JSON.stringify(searches));
    }
}

// 이벤트 리스너 연결
searchBtn.addEventListener('click', () => {
    const city = cityInput.value;
    if(city) getWeather(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value;
        if(city) getWeather(city);
    }
});

// 초기 실행 (예: 서울)
getWeather('Seoul');