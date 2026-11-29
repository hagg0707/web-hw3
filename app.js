let sumA = 0;

for (let i = 0; i < ratings.length; i++) {
    sumA += ratings[i];
}

console.log("A1 평균 평점:", sumA / ratings.length);


let maxA = 0;

for (let i = 1; i < ratings.length; i++) {
    if (ratings[i] > ratings[maxA]) {
        maxA = i;
    }
}

console.log("A2 최고 평점:", titles[maxA], ratings[maxA]);


let countA = 0;

for (let i = 0; i < ratings.length; i++) {
    if (ratings[i] >= 8) {
        countA++;
    }
}

console.log("A3 8점 이상:", countA + "편");


let count2020A = 0;
let count2010A = 0;
let count2000A = 0;
let countBeforeA = 0;

for (let i = 0; i < years.length; i++) {

    const decade = years[i] - (years[i] % 10);

    switch (decade) {
        case 2020:
            count2020A++;
            break;

        case 2010:
            count2010A++;
            break;

        case 2000:
            count2000A++;
            break;

        default:
            countBeforeA++;
    }
}

console.log(
    "A4",
    "2020년대", count2020A + "편,",
    "2010년대", count2010A + "편,",
    "2000년대", count2000A + "편,",
    "그 이전", countBeforeA + "편"
);


let bigA = "";

for (let i = 0; i < audiences.length; i++) {
    if (audiences[i] >= 1000000) {
        bigA += titles[i] + " ";
    }
}

if (bigA === "") {
    bigA = "없음";
}

console.log("A5 관객 100만 이상:", bigA);


function average(list) {
    return averageBy(list, "rating");
}


function best(list) {

    if (list.length === 0) {
        return null;
    }

    let topMovie = list[0];

    for (const m of list) {
        if (m.rating > topMovie.rating) {
            topMovie = m;
        }
    }

    return topMovie;
}


function filterByRating(list, min) {
    return list.filter(m => m.rating >= min);
}


function sortBy(list, key, desc) {

    const sign = desc ? -1 : 1;

    return [...list].sort((a, b) => {

        if (typeof a[key] === "string") {
            return sign * a[key].localeCompare(b[key]);
        }

        return sign * (a[key] - b[key]);

    });
}


function search(list, keyword) {

    const word = keyword.trim().toLowerCase();

    return list.filter(m =>
        m.title.toLowerCase().includes(word)
    );
}


function formatNumber(n) {
    return Number(n).toLocaleString("ko-KR");
}


function yearsSince(dateStr) {
    return new Date().getFullYear() -
        new Date(dateStr).getFullYear();
}


function posterUrl(path, size) {

    if (!path) {
        return "";
    }

    if (path.startsWith("http")) {
        return path;
    }

    return "https://image.tmdb.org/t/p/" + size + path;
}


let favorites = [];

try {
    const savedFavorites = JSON.parse(
        localStorage.getItem("movieFavorites")
    );

    if (Array.isArray(savedFavorites)) {
        favorites = savedFavorites;
    }
} catch (error) {
    favorites = [];
}


function updateFavoriteCount() {
    document.getElementById("likeCount").textContent =
        "즐겨찾기 " + favorites.length + "편";
}


function saveFavorites() {
    localStorage.setItem(
        "movieFavorites",
        JSON.stringify(favorites)
    );

    updateFavoriteCount();
}


function renderCards(list) {

    const board = document.getElementById("board");
    const emptyMessage = document.getElementById("emptyMessage");

    board.innerHTML = "";

    if (list.length === 0) {
        emptyMessage.classList.remove("is-hidden");
    } else {
        emptyMessage.classList.add("is-hidden");
    }

    for (const m of list) {

        const card = document.createElement("article");

        card.className = "card";
        card.dataset.type = m.type;
        card.dataset.title = m.title;

        if (m.rating >= 8) {
            card.classList.add("hot");
        }

        const poster = m.poster
            ? `<img class="poster" src="${posterUrl(m.poster, "w342")}" alt="${m.title} 포스터">`
            : `<div class="poster-fallback">영화 포스터 없음</div>`;

        const rank = m.type === "boxoffice"
            ? `<span class="rank">${m.rank}</span>`
            : "";

        const audience = m.type === "boxoffice"
            ? `<p class="audience">누적 ${formatNumber(m.audience)}명</p>`
            : "";

        const isFavorite = favorites.includes(m.title);

        card.innerHTML = `
            ${poster}
            ${rank}
            <span class="badge">${m.rating.toFixed(1)}</span>
            <button type="button" class="favorite-button ${isFavorite ? "liked" : ""}" aria-label="즐겨찾기">
                ${isFavorite ? "♥" : "♡"}
            </button>
            <div class="info">
                <h3>${m.title}</h3>
                <p class="year">개봉 ${m.date}</p>
                ${audience}
            </div>
        `;

        board.appendChild(card);
    }

    document.getElementById("count").textContent =
        list.length + "편";
}


function renderBoxoffice() {

    const board = document.getElementById("boxoffice-board");

    board.innerHTML = "";

    const boxoffice = movies.filter(m => m.type === "boxoffice");

    for (const m of boxoffice) {

        const card = document.createElement("article");

        card.className = "card";

        if (m.rating >= 8) {
            card.classList.add("hot");
        }

        card.innerHTML = `
            <img class="poster"
                 src="${posterUrl(m.poster, "w342")}"
                 alt="${m.title} 포스터">

            <span class="rank">${m.rank}</span>
            <span class="badge">${m.rating.toFixed(1)}</span>

            <div class="info">
                <h3>${m.title}</h3>
                <p class="year">개봉 ${m.date}</p>
                <p class="audience">
                    누적 ${formatNumber(m.audience)}명
                </p>
            </div>
        `;

        board.appendChild(card);
    }
}


function getView() {

    const keyword = document.getElementById("q").value;
    const sortKey = document.getElementById("sort").value;
    const selectedType = document.querySelector(
        'input[name="typeFilter"]:checked'
    ).value;

    let list = [...movies];

    if (selectedType !== "all") {
        list = list.filter(m => m.type === selectedType);
    }

    if (keyword.trim() !== "") {
        list = search(list, keyword);
    }

    if (sortKey === "title") {
        list = sortBy(list, sortKey, false);
    } else {
        list = sortBy(list, sortKey, true);
    }

    return list;
}


function refresh() {
    renderCards(getView());
}


function applySort() {
    refresh();
}


function showDetail(movie) {

    const detail = document.getElementById("detail");
    const detailBody = document.getElementById("detailBody");

    const poster = movie.poster
        ? `<img class="detail-poster" src="${posterUrl(movie.poster, "w500")}" alt="${movie.title} 포스터">`
        : `<div class="poster-fallback detail-poster">영화 포스터 없음</div>`;

    const overview = movie.overview || "줄거리 정보가 없습니다.";

    detailBody.innerHTML = `
        <div class="detail-content">
            ${poster}
            <div class="detail-info">
                <h2>${movie.title}</h2>
                <p>개봉일: ${movie.date}</p>
                <p>평점: ${movie.rating.toFixed(1)}점</p>
                <p>줄거리</p>
                <p class="detail-overview">${overview}</p>
            </div>
        </div>
    `;

    detail.showModal();
}


document.getElementById("board").addEventListener("click", function(e) {

    const card = e.target.closest(".card");

    if (!card) {
        return;
    }

    const favoriteButton = e.target.closest(".favorite-button");

    if (favoriteButton) {

        const title = card.dataset.title;

        if (favorites.includes(title)) {
            favorites = favorites.filter(item => item !== title);
        } else {
            favorites.push(title);
        }

        saveFavorites();
        refresh();

        return;
    }

    const movie = movies.find(m =>
        m.title === card.dataset.title
    );

    if (movie) {
        showDetail(movie);
    }
});


document.getElementById("q").addEventListener("input", refresh);

document.getElementById("sort").addEventListener("change", refresh);

document.querySelectorAll('input[name="typeFilter"]').forEach(input => {
    input.addEventListener("change", refresh);
});


document.getElementById("closeDetail").addEventListener("click", function() {
    document.getElementById("detail").close();
});


document.getElementById("detail").addEventListener("click", function(e) {

    if (e.target === this) {
        this.close();
    }
});


function getList(data) {
    return data.results;
}


function averageBy(list, key) {

    if (list.length === 0) {
        return 0;
    }

    let sum = 0;

    for (const m of list) {
        sum += Number(m[key]);
    }

    return sum / list.length;
}


if (typeof TMDB !== "undefined" && TMDB.results) {

    const tmdbList = getList(TMDB);

    console.log(
        "C1 페이지:", TMDB.page,
        "전체 페이지:", TMDB.total_pages,
        "전체 영화:", TMDB.total_results,
        "현재 영화 수:", tmdbList.length
    );

    console.log(
        "C2 상영작 평균 평점:",
        averageBy(tmdbList, "vote_average").toFixed(1)
    );

    console.table(
        sortBy(tmdbList, "vote_average", true).slice(0, 5),
        ["title", "release_date", "vote_average"]
    );

    const keywordC = tmdbList.length > 0
        ? tmdbList[0].title.substring(0, 2)
        : "영화";

    console.log(
        "C4 검색 결과:",
        search(
            tmdbList.map(m => ({
                title: m.title
            })),
            keywordC
        ).length + "편"
    );
}


const bestMovie = best(movies);

const topAudience = sortBy(movies, "audience", true)[0];

document.getElementById("out").textContent =
    "전체 영화 " + movies.length + "편, 평균 평점 " +
    average(movies).toFixed(1) + "점\n" +

    "최고 평점 " + bestMovie.title + " (" +
    bestMovie.rating.toFixed(1) + "점, 개봉한 지 " +
    yearsSince(bestMovie.date) + "년)\n" +

    "관객 1위 " + topAudience.title + " (누적 " +
    formatNumber(topAudience.audience) + "명)";


renderCards(movies.filter(m => m.type === "mine"));

renderBoxoffice();

updateFavoriteCount();
