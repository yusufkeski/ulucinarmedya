/* script.js - MENÜ VE SLIDER DÜZELTİLMİŞ TAM SÜRÜM */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Veritabanı ve Temizlik
    if (typeof fixDatabaseErrors === 'function') fixDatabaseErrors();
    
    // 2. Temel Ayarlar
    setupTheme();
    updateClock();
    getWeather();
    setupMobileMenu(); // <-- MENÜYÜ BAŞLATAN FONKSİYON
    setupWhatsApp();
    
    // Yan sekmeler varsa doldur
    if (typeof setupSideTabs === 'function') setupSideTabs();

    // 3. Sayfa Kontrolü ve Yükleme
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
        loadNewsToHomepage(); 
        
        // Slider HTML'de hazırsa (ulu çınar özel), sadece başlat
        if (document.querySelector('.mySlides')) {
            showSlides(slideIndex);
            setInterval(() => { slideIndex++; showSlides(slideIndex); }, 5000);
        } else {
            // Yoksa (ki senin kodda var), yükle
            loadSliderNews();     
        }
    }

    if (window.location.pathname.includes('news.html') || window.location.pathname.includes('haber') || document.getElementById('detail-title')) {
        loadNewsDetail();
        loadReactions();
        loadComments();
    }

    // Saati güncelle
    setInterval(updateClock, 1000);
});

/* --- MENÜYÜ AÇIP KAPATAN TAMİR EDİLMİŞ FONKSİYON --- */
function setupMobileMenu() {
    const btn = document.getElementById('hamburgerBtn');
    // ID 'navMenu'yu hedefliyoruz çünkü CSS'te ID kullandık
    const menu = document.getElementById('navMenu'); 

    if (btn && menu) {
        // Eski olayları temizlemek yerine direkt onclick atıyoruz
        btn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation(); 
            menu.classList.toggle('mobile-active'); 
        };

        // Menü açıkken sayfanın başka yerine tıklanırsa kapansın
        document.addEventListener('click', function(e) {
            if (!menu.contains(e.target) && !btn.contains(e.target)) {
                menu.classList.remove('mobile-active');
            }
        });
        
        // Linklere tıklayınca da kapansın
        const links = menu.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                menu.classList.remove('mobile-active');
            });
        });
    } else {
        console.log("Menü elementleri bulunamadı. HTML ID'lerini kontrol et: hamburgerBtn, navMenu");
    }
}

/* --- DİĞER FONKSİYONLAR --- */

function getFixedNewsData() {
    return [
        { id: 1, title: "Vezirköprü'de Büyük Dönüşüm Başlıyor", category: "Gündem", date: "Bugün", image: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80", content: "Vezirköprü Belediyesi tarafından başlatılan dev proje ile şehrin çehresi değişiyor." },
        { id: 2, title: "Festival Coşkusu Tüm Şehri Sardı", category: "Kültür", date: "Dün", image: "https://images.unsplash.com/photo-1533174072545-e8d4aa97edf9?auto=format&fit=crop&w=800&q=80", content: "Bu yıl düzenlenen Geleneksel Kültür Festivali rekor katılıma sahne oldu." },
        { id: 3, title: "Teknoloji Yatırımları Hız Kesmiyor", category: "Teknoloji", date: "14.12.2024", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80", content: "Genç girişimciler için kurulan yeni Teknoloji Geliştirme Merkezi (TEKMER) kapılarını açtı." },
        { id: 4, title: "Vezirköprüspor Şampiyonluğa Koşuyor", category: "Spor", date: "13.12.2024", image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80", content: "Ligin bitimine haftalar kala en yakın rakibine 5 puan fark atan Vezirköprüspor, şampiyonluk şarkıları söylemeye başladı." },
        { id: 5, title: "Kanyon Turizminde Hedef 1 Milyon", category: "Turizm", date: "12.12.2024", image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80", content: "Dünyanın sayılı kanyonlarından olan Şahinkaya Kanyonu sezona hazır." },
        { id: 101, title: "Vezirköprü Devlet Hastanesi'ne 5 Yeni Doktor", category: "Sağlık", date: "Bugün 14:30", image: "https://images.unsplash.com/photo-1538108149393-fbbd8189718c?auto=format&fit=crop&w=800&q=80", content: "Sağlık Bakanlığı atamaları kapsamında Vezirköprü Devlet Hastanesi kadrosuna 5 yeni uzman doktor atandı." },
        { id: 102, title: "Planlı Elektrik Kesintisi Uyarısı", category: "Gündem", date: "Bugün 13:15", image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=800&q=80", content: "Bakım onarım çalışmaları nedeniyle yarın elektrik kesintisi uygulanacak." },
        { id: 103, title: "Pazaryerinde Sıkı Denetim", category: "Ekonomi", date: "Bugün 12:00", image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=800&q=80", content: "Zabıta ekipleri pazar yerinde denetim yaptı." },
        { id: 201, title: "Şahinkaya Kanyonu Rekor Kırdı", category: "Turizm", date: "Dün", image: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=800&q=80", content: "Kanyon ziyaretçi rekoru kırdı." },
        { id: 301, title: "Tarihi Bedesten Gün Yüzüne Çıkıyor", category: "Kültür", date: "10.12.2024", image: "https://images.unsplash.com/photo-1548504778-b800c1964205?auto=format&fit=crop&w=800&q=80", content: "Bedesten çarşısı restore ediliyor." }
    ];
}
function getAllNewsCombined() {
    const dbNews = JSON.parse(localStorage.getItem('newsDatabase')) || [];
    const sliderNews = JSON.parse(localStorage.getItem('sliderDatabase')) || [];
    const fixedData = getFixedNewsData();
    return [...dbNews, ...sliderNews, ...fixedData];
}
function loadNewsToHomepage() {
    const newsContainer = document.querySelector('.news-grid');
    if (!newsContainer) return;
    const dbNews = JSON.parse(localStorage.getItem('newsDatabase')) || [];
    const fixed = getFixedNewsData().filter(n => n.id > 100); 
    const displayList = [...dbNews, ...fixed];
    displayList.forEach(news => {
        const htmlCode = `<div class="glass news-card"><img src="${news.image}" alt="Haber Resmi"><div class="card-body"><span class="tag">${news.category}</span><h3>${news.title}</h3><p>${news.content.substring(0, 100)}...</p><small>📅 ${news.date}</small><a href="news.html?id=${news.id}" class="read-more">Oku →</a></div></div>`;
        newsContainer.insertAdjacentHTML('beforeend', htmlCode); 
    });
}
function loadSliderNews() {
    const sliderTrack = document.getElementById('newsSlider');
    // Eğer HTML'de sliderTrack yoksa (örneğin mySlides elle yazılmışsa) sliderTrack null olabilir, bu sorun değil.
    if(sliderTrack) {
        // "Öne Çıkanlar" sliderı (Alt kısımdaki)
        const mansetler = getFixedNewsData().filter(x => x.id <= 5);
        mansetler.forEach(news => {
            const slideHTML = `<a href="news.html?id=${news.id}" class="slider-card glass" style="display:block; text-decoration:none; color:inherit;"><img src="${news.image}" alt="Haber"><div class="slider-info"><span class="tag">${news.category}</span><h4>${news.title}</h4></div></a>`;
            sliderTrack.insertAdjacentHTML('afterbegin', slideHTML);
        });
    }
}

/* --- MANŞET SLIDER (ÜST KISIM) --- */
let slideIndex = 1;
function currentSlide(n) { showSlides(slideIndex = n); }
function showSlides(n) {
    let i;
    let slides = document.getElementsByClassName("mySlides");
    let dots = document.getElementsByClassName("dot");
    if (!slides.length) return; // Slider yoksa çık
    if (n > slides.length) {slideIndex = 1}    
    if (n < 1) {slideIndex = slides.length}
    for (i = 0; i < slides.length; i++) { slides[i].style.display = "none"; }
    for (i = 0; i < dots.length; i++) { dots[i].className = dots[i].className.replace(" active", ""); }
    slides[slideIndex-1].style.display = "block";  
    if (dots.length > 0) { dots[slideIndex-1].className += " active"; }
}

/* --- WHATSAPP BUTONU --- */
function setupWhatsApp() {
    if(document.querySelector('.js-whatsapp-btn')) return;
    const wpBtn = document.createElement('a');
    wpBtn.className = 'js-whatsapp-btn'; 
    wpBtn.href = "https://wa.me/905439736631";
    wpBtn.target = "_blank";
    wpBtn.style.cssText = "position: fixed; bottom: 25px; right: 25px; width: 60px; height: 60px; background-color: #25d366; border-radius: 50%; z-index: 999999; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.4); animation: pulse 2s infinite;";
    wpBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="35px" height="35px"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.025-.446.124-.595.134-.134.297-.347.446-.521.149-.173.198-.297.297-.495.099-.198.05-.372-.025-.521-.074-.149-.669-1.611-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.793.372-.272.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>';
    document.body.appendChild(wpBtn);
}

function setupTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const body = document.body;
    if (localStorage.getItem('theme') === 'dark') body.classList.add('dark-mode');
    if(toggleBtn) toggleBtn.addEventListener('click', () => { body.classList.toggle('dark-mode'); localStorage.setItem('theme', body.classList.contains('dark-mode') ? 'dark' : 'light'); });
}

function updateClock() { 
    if(document.getElementById('live-date')) document.getElementById('live-date').innerText = "📅 " + new Date().toLocaleDateString('tr-TR'); 
    if(document.getElementById('live-clock')) document.getElementById('live-clock').innerText = "🕒 " + new Date().toLocaleTimeString('tr-TR'); 
}

async function getWeather() {
    const weatherEl = document.getElementById('weather-widget');
    if (!weatherEl) return;
    try {
        const url = "https://api.open-meteo.com/v1/forecast?latitude=41.14&longitude=35.45&current_weather=true&timezone=auto";
        const response = await fetch(url);
        const data = await response.json();
        const temp = Math.round(data.current_weather.temperature);
        const code = data.current_weather.weathercode;
        let icon = "☁️"; if (code === 0) icon = "☀️"; else if (code <= 3) icon = "⛅"; else if (code <= 67) icon = "🌧️";
        weatherEl.innerHTML = `<span style="font-size:1.2rem;">${icon}</span> <span>${temp}°C Vezirköprü</span>`;
    } catch (error) { weatherEl.innerText = ""; }
}

function toggleSpeech() { if (!('speechSynthesis' in window)) return; const t=document.getElementById('detail-title').innerText, c=document.getElementById('detail-content').innerText; const u=new SpeechSynthesisUtterance(t+". "+c); u.lang='tr-TR'; window.speechSynthesis.speak(u); }
function addReaction(type) { const p=new URLSearchParams(window.location.search); const id=p.get('id'); if(!id)return; const k=`reaction_${id}_${type}`; let c=parseInt(localStorage.getItem(k))||0; c++; localStorage.setItem(k,c); document.getElementById(`count-${type}`).innerText=c; }
function loadReactions() { const p=new URLSearchParams(window.location.search); const id=p.get('id'); if(!id)return; ['like','love','sad','angry'].forEach(t=>{const k=`reaction_${id}_${t}`; const c=localStorage.getItem(k)||0; const e=document.getElementById(`count-${t}`); if(e)e.innerText=c;}); }
function nativeShare() { if(navigator.share){navigator.share({title:document.title,url:window.location.href});}else{navigator.clipboard.writeText(window.location.href);alert("Kopyalandı!");} }
function setupSideTabs() { const d=getAllNewsCombined(); const s=document.getElementById('tab-son'); if(s){s.innerHTML=""; d.slice(0,5).forEach(n=>s.innerHTML+=`<a href="news.html?id=${n.id}" class="side-news-item" style="display:block;padding:10px;border-bottom:1px solid rgba(255,255,255,0.1);text-decoration:none;color:inherit;"><span style="background:#d32f2f;color:white;padding:2px 6px;border-radius:4px;font-size:0.7rem;">${n.date.split(' ')[1]||'Yeni'}</span> ${n.title}</a>`)} const p=document.getElementById('tab-populer'); if(p){p.innerHTML=""; getFixedNewsData().filter(n=>n.id>=200&&n.id<300).forEach((n,i)=>p.innerHTML+=`<a href="news.html?id=${n.id}" class="side-news-item" style="display:flex;gap:10px;padding:10px;border-bottom:1px solid rgba(255,255,255,0.1);text-decoration:none;color:inherit;"><div style="font-size:1.5rem;font-weight:bold;color:var(--primary);opacity:0.5;">${i+1}</div>${n.title}</a>`)} const y=document.getElementById('tab-yerel'); if(y){y.innerHTML=""; d.filter(n=>n.id>=300).forEach(n=>y.innerHTML+=`<a href="news.html?id=${n.id}" class="side-news-item" style="display:flex;gap:10px;padding:10px;border-bottom:1px solid rgba(255,255,255,0.1);text-decoration:none;color:inherit;"><img src="${n.image}" style="width:50px;height:50px;object-fit:cover;border-radius:5px;">${n.title}</a>`)} }
function openSideTab(e,n){document.querySelectorAll('.tab-content-side').forEach(x=>x.style.display='none');document.querySelectorAll('.tab-link').forEach(x=>{x.classList.remove('active');x.style.borderBottom='none'});document.getElementById(n).style.display='block';e.currentTarget.classList.add('active');e.currentTarget.style.borderBottom='3px solid #d32f2f'}
function searchNews() { const f = document.getElementById('miniSearchInput').value.toLowerCase(); document.querySelectorAll('.news-card').forEach(c => { c.style.display = c.innerText.toLowerCase().includes(f) ? 'flex' : 'none'; }); }
function addNews() { const t=document.getElementById('newsTitle').value,c=document.getElementById('newsCategory').value,ct=document.getElementById('newsContent').value,i=document.getElementById('newsImage').value,s=document.getElementById('isSlider').checked; if(t.trim()===""||ct.trim()===""){alert("Hata!");return;} const n={id:Date.now(),title:t,category:c,content:ct,image:i||"https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800",date:new Date().toLocaleDateString('tr-TR')}; let d=s?'sliderDatabase':'newsDatabase'; let l=JSON.parse(localStorage.getItem(d))||[]; l.unshift(n); localStorage.setItem(d,JSON.stringify(l)); alert("Kayıt Başarılı!"); location.reload(); }
function slideScroll(d) { document.getElementById('newsSlider').scrollBy({left:d*300, behavior:'smooth'}); }
function fixDatabaseErrors() { if (!localStorage.getItem('fixApplied_v7')) { localStorage.removeItem('newsDatabase'); localStorage.setItem('fixApplied_v7', 'true'); } }
function loadNewsDetail() { const p=new URLSearchParams(window.location.search); const id=p.get('id'); if(!id)return; const d=getAllNewsCombined(); const n=d.find(x=>x.id==id); if(n){document.getElementById('detail-title').innerText=n.title;document.getElementById('detail-cat').innerText=n.category;document.getElementById('detail-date').innerText="📅 "+n.date;document.getElementById('detail-content').innerText=n.content;const img=document.getElementById('detail-image');if(img){img.src=n.image;img.style.display="block";}document.title=n.title+" - Ulu Çınar";} }
function loadComments(){const id=new URLSearchParams(window.location.search).get('id');if(!id)return;const l=document.getElementById('comment-list');if(!l)return;l.innerHTML="";(JSON.parse(localStorage.getItem(`comments_${id}`))||[]).reverse().forEach(c=>l.innerHTML+=`<div style="background:white;padding:10px;margin-bottom:10px;border-left:4px solid #d32f2f;"><b>${c.name}</b>: ${c.text}</div>`)}
function postComment(){const n=document.getElementById('comment-name').value,t=document.getElementById('comment-text').value,id=new URLSearchParams(window.location.search).get('id');if(!n||!t)return;const c=JSON.parse(localStorage.getItem(`comments_${id}`))||[];c.push({name:n,text:t});localStorage.setItem(`comments_${id}`,JSON.stringify(c));alert("Yorum eklendi!");loadComments();document.getElementById('comment-name').value="";document.getElementById('comment-text').value="";}
function acceptCookies(){document.getElementById('cookie-banner').style.display='none';localStorage.setItem('cookiesAccepted','true');}
if(!localStorage.getItem('cookiesAccepted')) setTimeout(()=>document.getElementById('cookie-banner').style.display='flex',2000);
function topFunction() { window.scrollTo({top: 0, behavior: 'smooth'}); }