// Prayer times worked out on the device: Jordan's angles (Fajr 18, Isha 18), Asr at one shadow length, Maghrib five minutes after sunset. Jordan is UTC+3 all year.
// ptimes(lat, lon, "YYYY-MM-DD") = [fajr, sunrise, dhuhr, asr, maghrib, isha] in minutes after midnight, Jordan time
function ptimes(lat,lon,day){const R=Math.PI/180,D=Date.parse(day+'T00:00:00Z')/864e5+2440587.5-2451545,
sun=t=>{const d=D+t/24-3/24,g=(357.529+.98560028*d)*R,q=280.459+.98564736*d,l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=(23.439-3.6e-7*d)*R;let ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/R/15,eq=(q/15-ra)%24;if(eq>12)eq-=24;if(eq<-12)eq+=24;return[Math.asin(Math.sin(e)*Math.sin(l)),eq]},
noon=t=>12+3-lon/15-sun(t)[1],hour=(alt,t,s)=>{for(let i=0;i<3;i++){const dc=sun(t)[0];t=noon(t)+s*Math.acos((Math.sin(alt*R)-Math.sin(lat*R)*Math.sin(dc))/(Math.cos(lat*R)*Math.cos(dc)))/R/15}return t};
let as=15;for(let i=0;i<3;i++){const dc=sun(as)[0];as=hour(Math.atan(1/(1+Math.tan(Math.abs(lat*R-dc))))/R,as,1)}
return[hour(-18,5,-1),hour(-.833,6.5,-1),noon(12),as,hour(-.833,18,1)+5/60,hour(-18,19,1)].map(x=>Math.round(x*60))}
