let defaultMovies=[
{id:1,title:"Pathaan Returns",genre:"Action",lang:"Hindi",actor:"Shah Rukh Khan",director:"Siddharth Anand",rating:8.5,pop:99,date:"2026-12-20",img:"https://picsum.photos/seed/movie1/400/550",desc:"Action thriller movie.",upcoming:false},
{id:2,title:"Galaxy War",genre:"Sci-Fi",lang:"English",actor:"Tom Cruise",director:"James Cameron",rating:9.0,pop:95,date:"2026-12-25",img:"https://picsum.photos/seed/movie2/400/550",desc:"Space adventure movie.",upcoming:false},
{id:3,title:"Comedy Night",genre:"Comedy",lang:"Hindi",actor:"Kapil Sharma",director:"Rohit Shetty",rating:7.8,pop:85,date:"2026-12-18",img:"https://picsum.photos/seed/movie3/400/550",desc:"Full family comedy.",upcoming:false},
{id:4,title:"Dark House",genre:"Horror",lang:"English",actor:"Emma Stone",director:"James Wan",rating:7.5,pop:80,date:"2026-12-22",img:"https://picsum.photos/seed/movie4/400/550",desc:"Horror mystery movie.",upcoming:false},
{id:5,title:"Love in Mumbai",genre:"Romance",lang:"Hindi",actor:"Alia Bhatt",director:"Karan Johar",rating:8.2,pop:90,date:"2027-01-10",img:"https://picsum.photos/seed/movie5/400/550",desc:"Romantic drama.",upcoming:true},
{id:6,title:"Future City",genre:"Sci-Fi",lang:"English",actor:"Zendaya",director:"Christopher Nolan",rating:9.2,pop:97,date:"2027-01-15",img:"https://picsum.photos/seed/movie6/400/550",desc:"Upcoming sci-fi film.",upcoming:true}
];
let movies=JSON.parse(localStorage.getItem("movies"))||defaultMovies;
let bookings=JSON.parse(localStorage.getItem("bookings"))||[];
let users=JSON.parse(localStorage.getItem("users"))||[];
let user=JSON.parse(localStorage.getItem("user"))||null;
let favs=JSON.parse(localStorage.getItem("favs"))||[];
let usedCoupons=JSON.parse(localStorage.getItem("usedCoupons"))||[];
let locked=JSON.parse(localStorage.getItem("locked"))||{};
let selectedMovie=null,theatre="PVR Phoenix",date="",time="",selectedSeats=[],discount=0,editId=null,timerInt=null;
let theatres=["PVR Phoenix","INOX R-City","Cinepolis Andheri"];
let coupons={FIRST50:{type:"fixed",value:50,min:300,expiry:"2027-12-31",limit:1},MOVIE20:{type:"percent",value:20,min:500,expiry:"2027-12-31",limit:1},EXPIRED10:{type:"percent",value:10,min:100,expiry:"2025-01-01",limit:1}};
const $=id=>document.getElementById(id);
function save(){localStorage.setItem("movies",JSON.stringify(movies));localStorage.setItem("bookings",JSON.stringify(bookings));localStorage.setItem("users",JSON.stringify(users));localStorage.setItem("user",JSON.stringify(user));localStorage.setItem("favs",JSON.stringify(favs));localStorage.setItem("usedCoupons",JSON.stringify(usedCoupons));localStorage.setItem("locked",JSON.stringify(locked));}
function toast(m){$("toast").textContent=m;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",2500);}
function showSection(id){["home","details","booking","confirmation","auth","my","admin","error"].forEach(s=>$(s).classList.add("hidden"));$(id).classList.remove("hidden");if(id==="my")loadMy();window.scrollTo(0,0);}
function toggleTheme(){document.body.classList.toggle("light");}
function showAuth(){if(user){if(confirm("Logout karaycha ka?")){user=null;save();updateAuth();toast("Logged out");}}else showSection("auth");}
function updateAuth(){$("authBtn").textContent=user?user.name:"Login";$("adminBtn").classList.toggle("hidden",!(user&&user.role==="admin"));}
function register(){let n=$("name").value,e=$("email").value,p=$("pass").value;if(!n||!e.includes("@")||p.length<6)return toast("Valid name, email ani 6+ password tak");if(users.find(u=>u.email===e))return toast("User already exists");users.push({name:n,email:e,pass:p,role:"customer"});save();toast("Register zala, ata login kar");}
function login(){let e=$("email").value,p=$("pass").value;if(e==="admin@cine.com"&&p==="admin123"){user={name:"Admin",email:e,role:"admin"};}else{let u=users.find(u=>u.email===e&&u.pass===p);if(!u)return toast("Wrong email/password");user=u;}save();updateAuth();showSection("home");toast("Welcome "+user.name);}
function card(m){return `<div class="card"><img src="${m.img}"><div><h3>${m.title}</h3><p>${m.genre} | ${m.lang} | ⭐${m.rating}</p><p>${m.actor}</p><button onclick="toggleFav(${m.id})">${favs.includes(m.id)?"❤️ Favourite":"🤍 Add Favourite"}</button><button onclick="details(${m.id})">Details</button>${m.upcoming?"<p>Coming Soon</p>":`<button onclick="startBooking(${m.id})">Book Now</button>`}</div></div>`;}
function renderMovies(){let q=$("search").value.toLowerCase(),g=$("genreF").value,l=$("langF").value,s=$("sortF").value;
let list=movies.filter(m=>(m.title+m.actor+m.director).toLowerCase().includes(q)&&(g==="All"||m.genre===g)&&(l==="All"||m.lang===l)&&(!$("favOnly").checked||favs.includes(m.id)));
list.sort((a,b)=>s==="date"?new Date(b.date)-new Date(a.date):s==="rating"?b.rating-a.rating:b.pop-a.pop);
$("movies").innerHTML=list.filter(m=>!m.upcoming).map(card).join("")||"No movies found";
$("upcoming").innerHTML=list.filter(m=>m.upcoming).map(card).join("")||"No upcoming movies";}
$("search").addEventListener("input",renderMovies);
function toggleFav(id){favs=favs.includes(id)?favs.filter(f=>f!==id):[...favs,id];save();renderMovies();}
function details(id){let m=movies.find(x=>x.id===id);$("details").innerHTML=`<button onclick="showSection('home')">← Back</button><h2>${m.title}</h2><img src="${m.img}" width="250"><p>${m.desc}</p><p>Actor: ${m.actor}<br>Director: ${m.director}<br>Genre: ${m.genre}<br>Language: ${m.lang}<br>Rating: ⭐${m.rating}<br>Release: ${m.date}</p>${m.upcoming?"":`<button class="bookBtn" onclick="startBooking(${m.id})">Book Now</button>`}`;showSection("details");}
async function startBooking(id){if(!user){toast("Adhi login kar");return showSection("auth");}
$("loader").classList.remove("hidden");await new Promise(r=>setTimeout(r,600));$("loader").classList.add("hidden");
selectedMovie=movies.find(m=>m.id===id);selectedSeats=[];discount=0;$("coupon").value="";
$("bTitle").textContent=selectedMovie.title;
$("theatres").innerHTML=theatres.map(t=>`<button class="${t===theatre?'active':''}" onclick="theatre='${t}';startBooking(${id})">${t}</button>`).join("");
let ds=[0,1,2,3].map(i=>{let d=new Date();d.setDate(d.getDate()+i);return d.toISOString().slice(0,10);});date=date||ds[0];
$("dates").innerHTML=ds.map(d=>`<button class="${d===date?'active':''}" onclick="date='${d}';selectedSeats=[];startBooking(${id})">${d}</button>`).join("");
let ts=["10:00 AM","1:00 PM","4:00 PM","7:00 PM","10:00 PM"];time=time||ts[0];
$("times").innerHTML=ts.map(t=>`<button class="${t===time?'active':''}" onclick="time='${t}';selectedSeats=[];startBooking(${id})">${t}</button>`).join("");
renderSeats();showSection("booking");startTimer();}
function showKey(){return `${selectedMovie.id}|${theatre}|${date}|${time}`;}
function seatPrice(row){let base=row<3?180:row<7?250:400;let day=new Date(date).getDay();if(day===0||day===6)base+=50;if(time==="10:00 PM")base+=30;return base;}
function renderSeats(){let booked=bookings.filter(b=>b.key===showKey()&&b.status==="Confirmed").flatMap(b=>b.seats);
let now=Date.now();Object.keys(locked).forEach(k=>{if(locked[k]<now)delete locked[k];});
let html="";for(let r=0;r<10;r++){for(let c=1;c<=10;c++){let s=String.fromCharCode(65+r)+c;let cls=r<3?"":r<7?"gold":"premium";
let isBooked=booked.includes(s),isLocked=locked[showKey()+s]&&!selectedSeats.includes(s);
html+=`<button class="seat ${cls} ${selectedSeats.includes(s)?'selected':''} ${isBooked?'booked':''} ${isLocked?'locked':''}" ${isBooked||isLocked?'disabled':''} onclick="toggleSeat('${s}',${r})">${s}</button>`;}}
$("seats").innerHTML=html;updateSummary();}
function toggleSeat(s,r){if(selectedSeats.includes(s)){selectedSeats=selectedSeats.filter(x=>x!==s);delete locked[showKey()+s];}
else{if(locked[showKey()+s])return toast("Seat already locked ahe");selectedSeats.push(s);locked[showKey()+s]=Date.now()+5*60*1000;}
save();renderSeats();}
function totals(){let sub=selectedSeats.reduce((sum,s)=>sum+seatPrice(s.charCodeAt(0)-65),0);let fee=selectedSeats.length*20;let tax=Math.round(sub*0.18);return{sub,fee,tax,total:Math.max(0,sub+fee+tax-discount)};}
function updateSummary(){let t=totals();$("summary").innerHTML=`<h3>Summary</h3>Theatre: ${theatre}<br>Date: ${date} | Time: ${time}<br>Seats: ${selectedSeats.join(", ")||"None"}<br>Subtotal: ₹${t.sub}<br>Convenience Fee: ₹${t.fee}<br>Tax (18%): ₹${t.tax}<br>Discount: -₹${discount}<br><b>Total: ₹${t.total}</b>`;}
function applyCoupon(){let code=$("coupon").value.trim().toUpperCase(),c=coupons[code],t=totals();
if(!c)return toast("Invalid coupon");if(new Date(c.expiry)<new Date())return toast("Coupon expired");
if(t.sub<c.min)return toast("Minimum ₹"+c.min+" booking pahije");
if(usedCoupons.includes(user.email+code))return toast("Coupon already used");
discount=c.type==="percent"?Math.round(t.sub*c.value/100):c.value;toast("Coupon applied");updateSummary();}
function startTimer(){clearInterval(timerInt);let sec=300;timerInt=setInterval(()=>{sec--;$("timer").textContent="⏳ Seats lock timer: "+Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
if(sec<=0){clearInterval(timerInt);selectedSeats.forEach(s=>delete locked[showKey()+s]);selectedSeats=[];save();renderSeats();toast("Time sampala, seats release zale");}},1000);}
function confirmBooking(){if(!selectedSeats.length)return toast("Seat select kar");
let booked=bookings.filter(b=>b.key===showKey()&&b.status==="Confirmed").flatMap(b=>b.seats);
if(selectedSeats.some(s=>booked.includes(s)))return toast("Seat already booked ahe");
let t=totals(),id="CB"+Date.now().toString().slice(-8);
let b={id,key:showKey(),movie:selectedMovie.title,theatre,date,time,seats:[...selectedSeats],total:t.total,email:user.email,status:"Confirmed",created:new Date().toISOString()};
bookings.push(b);let code=$("coupon").value.trim().toUpperCase();if(discount&&code)usedCoupons.push(user.email+code);
selectedSeats.forEach(s=>delete locked[showKey()+s]);selectedSeats=[];clearInterval(timerInt);save();
$("confirmation").innerHTML=`<h2>✅ Booking Confirmed</h2><p>Booking ID: <b>${id}</b><br>Movie: ${b.movie}<br>Theatre: ${theatre}<br>${date} | ${time}<br>Seats: ${b.seats.join(", ")}<br>Total Paid: ₹${b.total}</p><img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${id}"><br><button onclick="showSection('my')">My Bookings</button>`;
showSection("confirmation");toast("Booking confirmed");}
function loadMy(){if(!user){$("profile").innerHTML="Login kar adhi";$("myBookings").innerHTML="";return;}
$("profile").innerHTML=`<p>Name: ${user.name}<br>Email: ${user.email}<br>Role: ${user.role}</p>`;
let mine=bookings.filter(b=>b.email===user.email);
$("myBookings").innerHTML=mine.map(b=>`<div class="bookingCard"><b>${b.id}</b> | ${b.movie}<br>${b.theatre} | ${b.date} ${b.time}<br>Seats: ${b.seats.join(", ")} | ₹${b.total} | ${b.status}<br>${b.status==="Confirmed"?`<button onclick="cancelBooking('${b.id}')">Cancel Booking</button>`:""}</div>`).join("")||"No bookings";}
function cancelBooking(id){let b=bookings.find(x=>x.id===id);let hours=(new Date(b.date)-new Date())/3600000;
let refund=hours>24?Math.round(b.total*0.9):hours>4?Math.round(b.total*0.5):0;
b.status="Cancelled (Refund ₹"+refund+")";save();loadMy();toast("Cancelled. Refund ₹"+refund);}
let chart;
function loadAdmin(){let ok=bookings.filter(b=>b.status==="Confirmed");let revenue=ok.reduce((s,b)=>s+b.total,0);
$("stats").innerHTML=`<p>Total Bookings: ${bookings.length} | Confirmed: ${ok.length}<br>Total Revenue: ₹${revenue}<br>Movies: ${movies.length} | Theatres: ${theatres.length}</p>`;
$("adminMovies").innerHTML=movies.map(m=>`<div class="bookingCard">${m.title} (${m.genre}) <button onclick="editMovie(${m.id})">Edit</button><button onclick="deleteMovie(${m.id})">Delete</button></div>`).join("");
$("adminBookings").innerHTML=bookings.map(b=>`<div class="bookingCard">${b.id} | ${b.email} | ${b.movie} | ₹${b.total} | ${b.status}</div>`).join("")||"No bookings";
if(chart)chart.destroy();chart=new Chart($("chart"),{type:"bar",data:{labels:movies.map(m=>m.title),datasets:[{label:"Bookings",data:movies.map(m=>ok.filter(b=>b.movie===m.title).length)}]}});}
function saveMovie(){let t=$("mTitle").value;if(!t)return toast("Title tak");
if(editId){let m=movies.find(x=>x.id===editId);m.title=t;m.genre=$("mGenre").value;m.lang=$("mLang").value;m.actor=$("mActor").value;editId=null;}
else movies.push({id:Date.now(),title:t,genre:$("mGenre").value||"Action",lang:$("mLang").value||"Hindi",actor:$("mActor").value,director:"",rating:8,pop:50,date:new Date().toISOString().slice(0,10),img:"https://picsum.photos/seed/"+Date.now()+"/400/550",desc:"New movie",upcoming:false});
save();renderMovies();loadAdmin();toast("Movie saved");}
function editMovie(id){let m=movies.find(x=>x.id===id);editId=id;$("mTitle").value=m.title;$("mGenre").value=m.genre;$("mLang").value=m.lang;$("mActor").value=m.actor;toast("Edit karun Save dab");}
function deleteMovie(id){movies=movies.filter(m=>m.id!==id);save();renderMovies();loadAdmin();}
function exportCSV(){let csv="ID,Email,Movie,Date,Time,Seats,Total,Status\n"+bookings.map(b=>[b.id,b.email,b.movie,b.date,b.time,b.seats.join(" "),b.total,b.status].join(",")).join("\n");
let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="bookings.csv";a.click();}
window.addEventListener("offline",()=>toast("Internet disconnect zala"));
updateAuth();renderMovies();