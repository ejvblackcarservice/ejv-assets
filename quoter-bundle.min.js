var EJV_KEY="AIzaSyD6GvwTNTBAiJAzeBodR_34EyAJ57NIJew",RATES={suv:{name:"2025 SUV Premier",base:20,mile:2.75,minute:1.95,minimum:60,hourly:100,hourlyMin:3},firstclass:{name:"SUV First Class",base:30,mile:3.25,minute:2.25,minimum:130,hourly:130,hourlyMin:3},sedan:{name:"Luxury Sedan",base:20,mile:2,minute:1.95,minimum:60,hourly:80,hourlyMin:2},xl:{name:"XL Económico",base:25,mile:2,minute:1.5,minimum:60,hourly:75,hourlyMin:3},economy:{name:"Economy Sedan",base:10,mile:2,minute:1.5,minimum:60,hourly:70,hourlyMin:2},wheelchair:{name:"Wheelchair Accessible Van",base:25,mile:2,minute:1.5,minimum:60,hourly:75,hourlyMin:3}},mode="p2p",places={pickup:null,dropoff:null},tokens={pickup:uuid(),dropoff:uuid()};function $(e){return document.getElementById(e)}function money(e){return"$"+e.toFixed(2)}function uuid(){return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(e){var t=16*Math.random()|0;return("x"===e?t:3&t|8).toString(16)})}function showErr(e){var t=$("errBox");t.textContent=e,t.style.display="block"}function hideErr(){$("errBox").style.display="none"}function setMode(e){mode=e,$("tabP2p").classList.toggle("on","p2p"===e),$("tabHr").classList.toggle("on","hr"===e),$("dropWrap").classList.toggle("hidden","hr"===e),$("hoursWrap").classList.toggle("hidden","p2p"===e),applyHourlyMin()}function applyHourlyMin(){var e=RATES[$("vehicle").value],t=$("hours");t.min=e.hourlyMin,parseInt(t.value||"0",10)<e.hourlyMin&&(t.value=e.hourlyMin)}function attachAutocomplete(e,t,n){var r=$(e),o=$(t),a=null;r.addEventListener("input",function(){places[n]=null;var e=r.value.trim();if(clearTimeout(a),e.length<3)return o.style.display="none",void(o.innerHTML="");a=setTimeout(function(){fetch("https://places.googleapis.com/v1/places:autocomplete",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":EJV_KEY,"X-Goog-FieldMask":"suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat"},body:JSON.stringify({input:e,sessionToken:tokens[n],languageCode:"en",regionCode:"US"})}).then(function(e){return e.json()}).then(function(e){o.innerHTML="";var t=e&&e.suggestions||[];t.length?(t.slice(0,6).forEach(function(e){var t=e.placePrediction;if(t){var a=t.structuredFormat&&t.structuredFormat.mainText?t.structuredFormat.mainText.text:"",i=t.structuredFormat&&t.structuredFormat.secondaryText?t.structuredFormat.secondaryText.text:"",l=document.createElement("div");if(l.innerHTML="",l.appendChild(document.createTextNode(a)),i){var u=document.createElement("small");u.textContent=i,l.appendChild(u)}l.addEventListener("click",function(){var e=i?a+", "+i:a;r.value=e,places[n]={placeId:t.placeId,label:e},tokens[n]=uuid(),o.style.display="none",o.innerHTML=""}),o.appendChild(l)}}),o.style.display="block"):o.style.display="none"}).catch(function(){o.style.display="none"})},250)}),document.addEventListener("click",function(e){e.target!==r&&(o.style.display="none")})}function pickupDateTime(){var e=$("date").value,t=$("time").value;if(!e||!t)return null;var n=new Date(e+"T"+t+":00");return isNaN(n.getTime())?null:n}function waypoint(e,t){if(places[t]&&places[t].placeId)return{placeId:places[t].placeId};var n=$(e).value.trim();return n?{address:n}:null}function label(e,t){return places[t]&&places[t].label?places[t].label:$(e).value.trim()}function quote(){hideErr();var e=$("vehicle").value,t=RATES[e],n=$("carseat").checked?20:0,r=pickupDateTime(),o=new Date;if(r){var a=$("goBtn");a.disabled=!0,a.textContent="Calculating…";var i=r.toLocaleString("en-US",{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),l="Vehicle: "+t.name+" · Passengers: "+$("pax").value+(n?" · Child car seat":"");if("hr"!==mode){var u=waypoint("pickup","pickup"),s=waypoint("dropoff","dropoff");if(!u||!s)return a.disabled=!1,a.textContent="Get My Price",void showErr("Please enter a pickup and a drop-off location.");var c=r.getTime()<o.getTime()+9e5?new Date(o.getTime()+9e5):r;fetch("https://routes.googleapis.com/directions/v2:computeRoutes",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":EJV_KEY,"X-Goog-FieldMask":"routes.distanceMeters,routes.duration"},body:JSON.stringify({origin:u,destination:s,travelMode:"DRIVE",routingPreference:"TRAFFIC_AWARE",departureTime:c.toISOString(),units:"IMPERIAL"})}).then(function(e){return e.json()}).then(function(e){if(!e.routes||!e.routes.length)throw new Error("noroute");var r=e.routes[0],o=r.distanceMeters/1609.344,a=parseInt(String(r.duration).replace("s",""),10)/60;window.__EJV_LEGS=window.__EJV_LEGS||[],window.__EJV_LEGS.length>=2&&(window.__EJV_LEGS=[]),window.__EJV_LEGS.push({miles:o,minutes:a,stop:!(!$("stop")||!$("stop").value.trim())});var u=Math.max(t.base+o*t.mile+a*t.minute,t.minimum)+n;v(u,"<b>"+o.toFixed(1)+" miles</b> · about <b>"+Math.round(a)+" min</b> drive at that time<br>"+l+"<br>From: "+label("pickup","pickup")+"<br>To: "+label("dropoff","dropoff")+"<br>When: "+i,"Hello EJV! I want to book a ride.\nFrom: "+label("pickup","pickup")+"\nTo: "+label("dropoff","dropoff")+"\nWhen: "+i+"\n"+l+"\nDistance: "+o.toFixed(1)+" mi · ~"+Math.round(a)+" min\nQuoted fixed price: "+money(u))}).catch(function(){a.disabled=!1,a.textContent="Get My Price",showErr("We could not price that route automatically. Call or WhatsApp (929) 698-4146 and we will quote you right away.")})}else{var d=Math.max(parseInt($("hours").value||"0",10),t.hourlyMin);window.__EJV_LEGS=[];var p=d*t.hourly+n;v(p,"<b>"+d+" hours</b> with your private chauffeur<br>"+l+"<br>Pickup: "+label("pickup","pickup")+"<br>When: "+i,"Hello EJV! I want to book the HOURLY service.\nPickup: "+label("pickup","pickup")+"\nWhen: "+i+"\nHours: "+d+"\n"+l+"\nQuoted price: "+money(p))}}else showErr("Please pick a date and pickup time so we can price traffic correctly.");function v(e,t,n){$("resAmt").textContent=money(e),$("resDet").innerHTML=t,$("waBtn").href="https://wa.me/19296984146?text="+encodeURIComponent(n),$("resBox").style.display="block",a.disabled=!1,a.textContent="Get My Price",$("resBox").scrollIntoView({behavior:"smooth",block:"nearest"})}}$("tabP2p").addEventListener("click",function(){setMode("p2p")}),$("tabHr").addEventListener("click",function(){setMode("hr")}),$("vehicle").addEventListener("change",applyHourlyMin),attachAutocomplete("pickup","acPickup","pickup"),attachAutocomplete("dropoff","acDropoff","dropoff"),function(){var e=(new Date).toISOString().slice(0,10);$("date").min=e,$("date").value=e}(),$("goBtn").addEventListener("click",quote),function(){var e={suv:1.95,firstclass:2.25,sedan:1.95,xl:1.5,economy:1.5,wheelchair:1.5};function t(e){return document.getElementById(e)}if(t("ejvQuote")&&!t("stop")){var n=t("dropWrap"),r=document.createElement("button");r.type="button",r.id="addStopBtn",r.textContent="+ Add a stop",r.style.cssText="margin-top:10px;padding:10px 12px;border-radius:10px;border:1px solid #c9a24b;background:#171410;color:#e6c877;font-size:14px;cursor:pointer;width:100%;font-family:inherit;";var o=document.createElement("div");o.id="stopWrap",o.className="hidden",o.innerHTML='<label for="stop">Stop address</label><div class="fieldwrap"><input id="stop" type="text" placeholder="Stop address" autocomplete="off"><div class="ac" id="acStop"></div></div><button type="button" id="removeStopBtn" style="margin-top:8px;padding:9px 12px;border-radius:10px;border:1px solid #2a2a2e;background:#0e0e10;color:#f4f1ea;font-size:13px;cursor:pointer;">Remove stop</button>',n.parentNode.insertBefore(r,n.nextSibling),n.parentNode.insertBefore(o,r.nextSibling),r.addEventListener("click",function(){o.classList.remove("hidden"),r.style.display="none"}),o.querySelector("#removeStopBtn").addEventListener("click",function(){l(),r.style.display=""}),t("tabHr").addEventListener("click",function(){l(),r.style.display="none"}),t("tabP2p").addEventListener("click",function(){r.style.display=""});try{window.places&&(places.stop=null),window.tokens&&(tokens.stop=uuid()),attachAutocomplete("stop","acStop","stop")}catch(e){}var a=window.fetch;window.fetch=function(e,n){var r=t("stop"),o=r&&r.value.trim().length>0;if(-1!==String(e).indexOf("computeRoutes")&&o&&n&&n.body)try{var i=JSON.parse(n.body),l=null;l=window.places&&places.stop&&places.stop.placeId?{placeId:places.stop.placeId}:{address:r.value.trim()},i.intermediates=[l],n.body=JSON.stringify(i)}catch(e){}return a(e,n)};var i=t("resDet");if(i)new MutationObserver(function(){var n=t("stop");if(n&&n.value.trim()&&-1===i.innerHTML.indexOf("Stop: +15 min")){var r=15*(e[t("vehicle").value]||1.95),o=t("resAmt");if(o){var a=window.__ejvParseAmt(o.textContent);if(!isNaN(a)){var l=a+r;o.textContent="$"+l.toFixed(2),i.innerHTML=i.innerHTML+"<br>Stop: +15 min (+$"+r.toFixed(2)+")";var u=t("waBtn");if(u)try{var s=u.href.split("text="),c=decodeURIComponent(s[1]||"");c=c.replace(/Quoted fixed price: \$[0-9.]+/,"Quoted fixed price: $"+l.toFixed(2)),c+=" Stop: +15 min",u.href="https://wa.me/19296984146?text="+encodeURIComponent(c)}catch(e){}}}}}).observe(i,{childList:!0,subtree:!0})}function l(){o.classList.add("hidden");var e=t("stop");e&&(e.value=""),window.places&&(places.stop=null)}}(),function(){if(!window.__ejvC5){window.__ejvC5=!0;var e=function(e){return document.getElementById(e)},t=e("goBtn");if(t){var n=document.querySelector(".tabs"),r=e("vehicle"),o=e("pax"),a=e("resBox"),i=e("resAmt"),l=e("resDet"),u=e("waBtn"),s=e("errBox");if(r&&a&&i&&l&&u){var c=window.setMode,d=window.fetch,p=window.quote;if("function"==typeof p){var v=RATES,f=null;if(d&&!d.__ejvW){var h=function(e,t){var n=d.apply(this,arguments);try{"string"==typeof e&&e.indexOf("computeRoutes")>-1&&n.then(function(e){try{e.clone().json().then(function(e){if(e&&e.routes&&e.routes.length){var t=e.routes[0],n=t.distanceMeters/1609.344,r=parseInt(String(t.duration).replace("s",""),10)/60;f={miles:n,mins:r}}}).catch(function(){})}catch(e){}}).catch(function(){})}catch(e){}return n};h.__ejvW=!0,window.fetch=h}var m=document.createElement("button");m.type="button",m.id="ejvTabRt",m.textContent="Round trip",m.addEventListener("click",function(){window.setMode("rt")}),n&&n.appendChild(m);var y=r.closest?r.closest(".row"):null;y||(y=r.parentNode);var b=document.createElement("div");b.id="ejvRtFields",b.style.display="none",b.style.marginTop="4px",b.innerHTML='<label for="ejvRtPickup">Return pickup</label><div class="fieldwrap"><input id="ejvRtPickup" type="text" placeholder="Return pickup address" autocomplete="off"><div class="ac" id="acRetPickup"></div></div><label for="ejvRtDropoff">Return drop-off</label><div class="fieldwrap"><input id="ejvRtDropoff" type="text" placeholder="Return drop-off address" autocomplete="off"><div class="ac" id="acRetDropoff"></div></div><div class="row"><div><label for="ejvRtDate">Return date</label><input id="ejvRtDate" type="date"></div><div><label for="ejvRtTime">Return time</label><input id="ejvRtTime" type="time"></div></div>',y&&y.parentNode&&y.parentNode.insertBefore(b,y);var x=document.createElement("div");x.id="ejvPref",x.style.marginTop="14px",x.innerHTML='<div style="font-size:12px;letter-spacing:.6px;text-transform:uppercase;color:#a8a29a;margin:12px 0 6px;">Preferences</div><div style="font-size:12px;letter-spacing:.6px;text-transform:uppercase;color:#a8a29a;margin:8px 0 6px;">Air conditioning</div><div style="display:flex;gap:8px;"><button type="button" data-ac="Warm" style="flex:1;padding:10px 6px;border-radius:10px;border:1px solid #2a2a2e;background:#0e0e10;color:#a8a29a;font-size:14px;cursor:pointer;">Warm</button><button type="button" data-ac="Cool" style="flex:1;padding:10px 6px;border-radius:10px;border:1px solid #2a2a2e;background:#0e0e10;color:#a8a29a;font-size:14px;cursor:pointer;">Cool</button><button type="button" data-ac="Cold" style="flex:1;padding:10px 6px;border-radius:10px;border:1px solid #2a2a2e;background:#0e0e10;color:#a8a29a;font-size:14px;cursor:pointer;">Cold</button></div><div style="font-size:12px;letter-spacing:.6px;text-transform:uppercase;color:#a8a29a;margin:12px 0 6px;">Your ride</div><div style="display:flex;gap:8px;"><button type="button" data-ride="Quiet" style="flex:1;padding:10px 6px;border-radius:10px;border:1px solid #2a2a2e;background:#0e0e10;color:#a8a29a;font-size:14px;cursor:pointer;">Quiet</button><button type="button" data-ride="Open to chat" style="flex:1;padding:10px 6px;border-radius:10px;border:1px solid #2a2a2e;background:#0e0e10;color:#a8a29a;font-size:14px;cursor:pointer;">Open to chat</button></div>',y&&y.parentNode&&y.parentNode.insertBefore(x,y.nextSibling);var g=document.createElement("div");g.id="ejvAir",g.style.marginTop="14px",g.innerHTML='<label class="chk"><input type="checkbox" id="ejvAirportChk"> This is an airport trip</label><p style="font-size:12px;color:#a8a29a;margin-top:6px;">We track the flight and adjust pickup if it changes.</p><div id="ejvFlightWrap" style="display:none;margin-top:8px;"><label for="ejvFlightNo">Flight number</label><input id="ejvFlightNo" type="text" placeholder="e.g. DL1234" autocomplete="off"></div>';var w=e("goBtn");w&&w.parentNode&&w.parentNode.insertBefore(g,w);var k=document.createElement("div");k.id="ejvVehList",k.style.display="none",k.style.marginTop="14px";var E=a.querySelector(".bookrow");E?a.insertBefore(k,E):a.appendChild(k);var T="",j="",M=null;x.querySelectorAll("button").forEach(function(e){e.addEventListener("click",function(){var t=e.getAttribute("data-ac"),n=e.getAttribute("data-ride");t&&(T=T===t?"":t),n&&(j=j===n?"":n),x.querySelectorAll("button").forEach(function(e){var t=e.getAttribute("data-ac")&&e.getAttribute("data-ac")===T||e.getAttribute("data-ride")&&e.getAttribute("data-ride")===j;e.style.borderColor=t?"#c9a24b":"#2a2a2e",e.style.color=t?"#e6c877":"#a8a29a",e.style.background=t?"#171410":"#0e0e10"}),M&&F()})});var L=e("ejvAirportChk"),S=e("ejvFlightWrap"),_=e("ejvFlightNo");if(L&&L.addEventListener("change",function(){S.style.display=L.checked?"block":"none",M&&F()}),_&&_.addEventListener("input",function(){M&&F()}),void 0!==places&&(places.rtPickup=null,places.rtDropoff=null),void 0!==tokens&&"function"==typeof uuid&&(tokens.rtPickup=uuid(),tokens.rtDropoff=uuid()),"function"==typeof attachAutocomplete){try{attachAutocomplete("ejvRtPickup","acRetPickup","rtPickup")}catch(e){}try{attachAutocomplete("ejvRtDropoff","acRetDropoff","rtDropoff")}catch(e){}}r.addEventListener("change",function(){M&&v[r.value]&&(M.selected=r.value,F(),G())}),window.setMode=function(t){if("rt"===t){c&&c("p2p"),window.mode="rt";var n=e("tabP2p"),r=e("tabHr");n&&n.classList.remove("on"),r&&r.classList.remove("on"),m.classList.add("on");var o=e("dropWrap");o&&o.classList.remove("hidden");var a=e("hoursWrap");a&&a.classList.add("hidden"),b.style.display="block";var i=e("pickup"),l=e("dropoff"),u=e("date"),s=e("time"),d=e("ejvRtPickup"),p=e("ejvRtDropoff"),v=e("ejvRtDate"),f=e("ejvRtTime");return d&&l&&(d.value=l.value),p&&i&&(p.value=i.value),v&&u&&u.value&&(v.value=function(e,t){var n=new Date(e+"T00:00:00");n.setDate(n.getDate()+t);var r="0"+(n.getMonth()+1),o="0"+n.getDate();return n.getFullYear()+"-"+r.slice(-2)+"-"+o.slice(-2)}(u.value,1)),void(f&&s&&(f.value=s.value))}c&&c(t),m.classList.remove("on"),b.style.display="none"};var C=t.cloneNode(!0);t.parentNode.replaceChild(C,t),C.addEventListener("click",async function(){var t=window.mode,n="hr"===t,i=e("hoursWrap");i&&i.classList&&(n=!i.classList.contains("hidden"));var l=e("goBtn");l&&(l.disabled=!0,l.textContent="Calculating…");var u=r.value,s=e("carseat")&&e("carseat").checked?20:0,c=o?o.value:"1",d=A(e("date").value,e("time").value),h=d?N(d):"";if(n){a.style.display="none",k.style.display="none";try{p()}catch(e){}if(!await $())return void(l&&(l.disabled=!1,l.textContent="Get My Price"));var m=v[u]&&v[u].hourlyMin||3,y=Math.max(parseInt(e("hours").value||"0",10),m),b={};["suv","firstclass","sedan","xl","economy","wheelchair"].forEach(function(t){v[t]&&(b[t]=y*v[t].hourly+s+D(e("time").value))});var x={mode:"hr",selected:u,totals:b,hrs:y,pax:c,extra:s,from:(e("pickup").value||"").trim(),when:h};return M=x,F(),G(),a.style.display="block",void(l&&(l.disabled=!1,l.textContent="Get My Price"))}var g=function(){var e=document.querySelector('input[placeholder*="Stop"]');if(e)return e;for(var t=document.querySelectorAll('input[type="text"]'),n=0;n<t.length;n++){var r=t[n].id;if(r&&"pickup"!==r&&"dropoff"!==r&&"ejvRtPickup"!==r&&"ejvRtDropoff"!==r&&"ejvFlightNo"!==r)return t[n]}return null}(),w=g?g.value.trim():"",E=(e("pickup").value||"").trim(),T=(e("dropoff").value||"").trim(),j="rt"===t,L="",S="",_="",C="";if(j&&(L=(e("ejvRtPickup").value||"").trim(),S=(e("ejvRtDropoff").value||"").trim(),_=e("ejvRtDate").value,C=e("ejvRtTime").value,!(L&&S&&_&&C)))return alert("Please enter the return pickup, drop-off, date and time."),void(l&&(l.disabled=!1,l.textContent="Get My Price"));a.style.display="none",k.style.display="none",f=null;try{p()}catch(e){}if(await $()){await new Promise(function(e){setTimeout(e,400)});var R=f?f.miles:0,I=f?f.mins:0,B=0,O=0;if(j){var J=e("pickup").value,V=e("dropoff").value,W=e("date").value,H=e("time").value,z=void 0!==places?places.pickup:null,U=void 0!==places?places.dropoff:null,Q=g?g.value:"";e("pickup").value=L,e("dropoff").value=S,e("date").value=_,e("time").value=C,void 0!==places&&(places.pickup=places.rtPickup||null,places.dropoff=places.rtDropoff||null),g&&(g.value=""),a.style.display="none",f=null;try{p()}catch(e){}if(!await $())return e("pickup").value=J,e("dropoff").value=V,e("date").value=W,e("time").value=H,void 0!==places&&(places.pickup=z,places.dropoff=U),g&&(g.value=Q),void(l&&(l.disabled=!1,l.textContent="Get My Price"));await new Promise(function(e){setTimeout(e,400)}),B=f?f.miles:0,O=f?f.mins:0,e("pickup").value=J,e("dropoff").value=V,e("date").value=W,e("time").value=H,void 0!==places&&(places.pickup=z,places.dropoff=U),g&&(g.value=Q)}var q={},K={},Y={};["suv","firstclass","sedan","xl","economy","wheelchair"].forEach(function(t){if(v[t]){var n=P(t,R,I,!!w)+s+D(e("time").value);K[t]=n;var r=0;j&&(r=P(t,B,O,!1)+D(C)),Y[t]=r,q[t]=n+r}});var X=A(_,C),Z=X?N(X):"";M={mode:j?"rt":"p2p",selected:u,totals:q,totalsOut:K,totalsRet:Y,outMiles:R,outMins:I,retMiles:B,retMins:O,from:E,to:T,when:h,stop:w,pax:c,extra:s,retFrom:L,retTo:S,retWhen:Z},F(),G(),a.style.display="block",l&&(l.disabled=!1,l.textContent="Get My Price")}else l&&(l.disabled=!1,l.textContent="Get My Price")})}}}}function R(e){return"$"+Number(e).toFixed(2)}function I(e){return String(null==e?"":e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function N(e){try{return e.toLocaleString("en-US",{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}catch(e){return""}}function A(e,t){if(!e||!t)return null;var n=new Date(e+"T"+t+":00");return isNaN(n.getTime())?null:n}function B(){var e=[];return T&&e.push("Air conditioning: "+T),j&&e.push("Ride: "+j),e.join(" · ")}function O(){var t=e("ejvAirportChk");if(!t||!t.checked)return"";var n=e("ejvFlightNo"),r=n?n.value.trim():"";return r?"Flight: "+r:"Flight: (not provided)"}function P(e,t,n,r){var o=v[e],a=Math.max(o.base+t*o.mile+n*o.minute,o.minimum);return r&&(a+=15*o.minute),a}function D(e){if(!e)return 0;var t=parseInt(String(e).slice(0,2),10);return isNaN(t)?0:t>=22||t<6?10:0}function F(){if(M){var e=M;i.textContent=R(e.totals[e.selected]-(e.stop?15*v[e.selected].minute:0)),l.innerHTML=function(){var e=M;if(!e)return"";var t=v[e.selected],n=[];"hr"===e.mode?n.push("<b>"+e.hrs+" hours</b> with your private chauffeur"):(n.push("<b>"+e.outMiles.toFixed(1)+" miles</b> · about <b>"+Math.round(e.outMins)+" min</b> drive"),"rt"===e.mode&&n.push("Return: <b>"+e.retMiles.toFixed(1)+" miles</b> · about <b>"+Math.round(e.retMins)+" min</b>")),n.push("Vehicle: "+t.name+" · Passengers: "+e.pax+(e.extra?" · Child car seat":""));var r=B();r&&n.push(I(r));var o=O();return o&&n.push(I(o)),"hr"===e.mode?(n.push("Pickup: "+I(e.from)),n.push("When: "+I(e.when))):(n.push("From: "+I(e.from)),n.push("To: "+I(e.to)),n.push("When: "+I(e.when)),e.stop&&n.push("Stop: "+I(e.stop)+" (+"+R(15*v[e.selected].minute)+")"),"rt"===e.mode&&(n.push("Return pickup: "+I(e.retFrom)),n.push("Return drop-off: "+I(e.retTo)),n.push("Return when: "+I(e.retWhen)),n.push("Outbound price: "+R(e.totalsOut[e.selected])),n.push("Return price: "+R(e.totalsRet[e.selected])))),n.join("<br>")}(),u.href=function(){var e=M;if(!e)return u.href;var t=v[e.selected],n=String.fromCharCode(10),r=[];"hr"===e.mode?(r.push("Hello EJV! I want to book the HOURLY service."),r.push("Pickup: "+e.from),r.push("When: "+e.when),r.push("Hours: "+e.hrs)):(r.push("Hello EJV! I want to book a ride."),r.push("From: "+e.from),r.push("To: "+e.to),r.push("When: "+e.when),e.stop&&r.push("Stop: "+e.stop)),r.push("Vehicle: "+t.name+" · Passengers: "+e.pax+(e.extra?" · Child car seat":""));var o=B();o&&r.push(o);var a=O();return a&&r.push(a),"hr"===e.mode?r.push("Quoted price: "+R(e.totals[e.selected])):("rt"===e.mode&&(r.push("Return pickup: "+e.retFrom),r.push("Return drop-off: "+e.retTo),r.push("Return when: "+e.retWhen),r.push("Return distance: "+e.retMiles.toFixed(1)+" mi · ~"+Math.round(e.retMins)+" min"),r.push("Outbound price: "+R(e.totalsOut[e.selected])),r.push("Return price: "+R(e.totalsRet[e.selected]))),r.push("Distance: "+e.outMiles.toFixed(1)+" mi · ~"+Math.round(e.outMins)+" min"),r.push("Quoted fixed price: "+R(e.totals[e.selected]-(e.stop?15*v[e.selected].minute:0)))),"https://wa.me/19296984146?text="+encodeURIComponent(r.join(n))}()}}function G(){if(M){var t=M,n=[];["firstclass","suv","sedan","xl","economy","wheelchair"].forEach(function(e){if(v[e]){var r=e===t.selected;n.push(window.__ejvRowHtml?window.__ejvRowHtml(e,v[e],R(t.totals[e]),r):'<div data-v="'+e+'" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;cursor:pointer;margin-top:6px;border:1px solid '+(r?"#c9a24b":"#2a2a2e")+";background:"+(r?"#171410":"#0e0e10")+';"><span style="font-size:14px;color:'+(r?"#e6c877":"#f4f1ea")+';">'+v[e].name+'</span><b style="color:#e6c877;font-size:15px;">'+R(t.totals[e])+"</b></div>")}}),k.innerHTML='<div class="ejv-veh-head"><h2>Choose your vehicle</h2><p>CHOOSE YOUR SERVICE</p></div><div class="ejv-vrows">'+n.join("")+"</div>",k.style.display="block",k.querySelectorAll("[data-v]").forEach(function(n){n.addEventListener("click",function(){var r=n.getAttribute("data-v");if(v[r]){t.selected=r;var o=e("vehicle");o&&(o.value=r),F(),G()}})})}}function $(){return new Promise(function(e){var t=Date.now(),n=setInterval(function(){s&&"block"===s.style.display?(clearInterval(n),e(!1)):"block"===a.style.display&&i.textContent?(clearInterval(n),e(!0)):Date.now()-t>15e3&&(clearInterval(n),e(!1))},200)})}}(),function(){var e=document.getElementById("ejvBook"),t=document.getElementById("ejvPayBtn"),n=document.getElementById("ejvBookErr");function r(e){return document.getElementById(e)}function o(e){window.EJV_PAY_LOADING&&window.EJV_PAY_LOADING(0);n.textContent=e,n.style.display="block";var o=r("waBtn");o&&(o.style.outline="3px solid #25D366",o.scrollIntoView({behavior:"smooth",block:"center"})),t.disabled=!1,t.textContent=t.getAttribute("data-label")||"Book & Pay"}function a(){var n,r=window.EJV_QUOTE;r&&r.vehiculo&&r.total>0?(e.style.display="block",t.setAttribute("data-label","Book & Pay "+(n=r.total,"$"+Number(n).toFixed(2))),t.disabled||(t.textContent=t.getAttribute("data-label"))):e.style.display="none"}t.addEventListener("click",function(){n.style.display="none";var e=window.EJV_QUOTE;if(e&&e.vehiculo){var a=r("bkName").value.trim(),i=r("bkPhone").value.trim(),l=r("bkEmail").value.trim();if(a&&i&&l)if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(l)){if(e.fecha&&e.hora)if(new Date(e.fecha+"T"+e.hora+":00").getTime()<Date.now()+24e5)return void o("We take reservations at least 40 minutes in advance. Please pick a later time — or book by WhatsApp below.");t.disabled=!0,t.textContent="Taking you to secure payment…";window.EJV_PAY_LOADING&&window.EJV_PAY_LOADING(1);var u={tipo:e.tipo,vehiculo:e.vehiculo,legs:e.legs||[],horas:e.horas||null,sillaInfantil:!!e.sillaInfantil,cliente:a,telefono:i,email:l,notas:r("bkNotes").value.trim(),fecha:e.fecha,hora:e.hora,recogida:e.recogida,destino:e.destino,parada:e.parada||null,pasajeros:e.pasajeros,maletas:e.maletas,vuelo:e.vuelo||null,prefAC:e.prefAC||null,prefRide:e.prefRide||null,regreso:e.regreso||null};fetch("https://createcheckout-n5f4ggz3za-ue.a.run.app",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(u)}).then(function(e){return e.json().then(function(t){if(!e.ok||!(t.clientSecret||t.url))throw new Error(t.error||"checkout");return t})}).then(function(e){if(e.clientSecret&&e.publishableKey&&window.EJV_EMBED_START)return window.EJV_EMBED_START(e);location.href=e.url}).catch(function(){o("Something went wrong starting the payment. You can book by WhatsApp instead — the green button below.")})}else o("Please enter a valid email.");else o("Please complete your name, phone and email.")}else o("Please get your price first.")}),window.EJV_BOOKING={refresh:a},a()}(),function(){function e(e){return document.getElementById(e)}function t(){try{var t=e("resBox"),n=e("resAmt");if(!t||!n)return;if("none"===t.style.display)return window.EJV_QUOTE=null,void(window.EJV_BOOKING&&window.EJV_BOOKING.refresh());var r=function(e){var t=window.__ejvParseAmt(e);return isNaN(t)?0:t}(n.textContent);if(!(r>0))return;var o=e("vehicle");if(!o||!o.value)return;for(var a,i=e("hoursWrap")&&!e("hoursWrap").classList.contains("hidden"),l=e("ejvTabRt"),u=l&&l.classList.contains("on")||"rt"===window.mode?"round":i?"hourly":"p2p",s=e("resDet")?e("resDet").textContent:"",c=[],d=/([0-9]+(?:\.[0-9]+)?)\s*miles[^0-9]*?([0-9]+)\s*min/g;null!==(a=d.exec(s));)c.push({miles:parseFloat(a[1]),minutes:parseInt(a[2],10)});var p=e("stop").value.trim()||null,v=[];"round"===u?(c[0]&&v.push({miles:c[0].miles,minutes:c[0].minutes,stop:!!p}),c[1]&&v.push({miles:c[1].miles,minutes:c[1].minutes,stop:!1})):"p2p"===u&&c[0]&&v.push({miles:c[0].miles,minutes:c[0].minutes,stop:!!p});var f=null,h=null,m=e("ejvPref");if(m)for(var y=m.querySelectorAll("button"),b=0;b<y.length;b++){var x=y[b].style.borderColor||"",g=y[b].style.background||"";"rgb(201, 162, 75)"!==x&&"#c9a24b"!==x&&"rgb(23, 20, 16)"!==g||(y[b].getAttribute("data-ac")&&(f=y[b].getAttribute("data-ac")),y[b].getAttribute("data-ride")&&(h=y[b].getAttribute("data-ride")))}var w=e("ejvFlightNo"),k=e("ejvAirportChk"),E=k&&k.checked&&w&&w.value.trim()?w.value.trim():null,T={tipo:u,vehiculo:o.value,total:r,legs:v,horas:i&&parseInt(e("hours").value,10)||null,sillaInfantil:!(!e("carseat")||!e("carseat").checked),fecha:e("date").value,hora:e("time").value,recogida:e("pickup").value.trim(),destino:e("dropoff").value.trim(),parada:p,pasajeros:parseInt(e("pax").value,10)||null,maletas:null,vuelo:E,prefAC:f,prefRide:h,regreso:null};"round"===u&&(T.regreso={fecha:(e("ejvRtDate")||e("ejvRetDate")||{}).value||null,hora:(e("ejvRtTime")||e("ejvRetTime")||{}).value||null,recogida:(e("ejvRtPickup")||{}).value||e("dropoff").value.trim()||null,destino:(e("ejvRtDropoff")||{}).value||e("pickup").value.trim()||null}),window.EJV_QUOTE=T,window.EJV_BOOKING&&window.EJV_BOOKING.refresh()}catch(e){}}var n=e("resBox");n&&new MutationObserver(function(){setTimeout(t,50)}).observe(n,{childList:!0,subtree:!0,attributes:!0,characterData:!0}),document.addEventListener("click",function(){setTimeout(t,300)}),window.EJV_QUOTE_UPDATE=t}(),function(){var e=window.fetch;window.fetch=function(t,n){var r=e.apply(this,arguments);try{return r.then(function(e){try{e.clone().json().then(function(e){if(e&&e.url)try{window.top.location.href=e.url}catch(e){}}).catch(function(){})}catch(e){}return e})}catch(e){return r}}}();var _gb=document.getElementById("goBtn");_gb&&_gb.addEventListener("click",function(){window.__EJV_LEGS=[]},!0),setInterval(function(){var e=window.EJV_QUOTE,t=window.__EJV_LEGS;e&&t&&(e.legs="hourly"===e.tipo?[]:t)},500),function(){if(!window.__ejvMG){window.__ejvMG=!0;var e=l("carseat"),t=null;if(e&&(t=e.closest?e.closest("label"):e.parentNode),t&&t.parentNode){var n=document.createElement("label");n.className="chk",n.innerHTML='<input type="checkbox" id="ejvMeetGreet"> Meet &amp; Greet — driver waits inside with a name sign <span style="color:var(--muted)">(+$50)</span>',t.parentNode.insertBefore(n,t.nextSibling);var r=l("ejvMeetGreet");if(r){r.addEventListener("change",d);var o=l("resDet");o&&new MutationObserver(function(){setTimeout(d,60)}).observe(o,{childList:!0,subtree:!0,characterData:!0});var a=window.fetch;if(a&&!a.__ejvMGW){var i=function(e,t){try{if("string"==typeof e&&-1!==e.indexOf("createcheckout")&&t&&"string"==typeof t.body){var n=JSON.parse(t.body);n.meetGreet=!!r.checked,t=Object.assign({},t,{body:JSON.stringify(n)})}}catch(e){}return a.call(this,e,t)};i.__ejvMGW=!0,window.fetch=i}}}}function l(e){return document.getElementById(e)}function u(e){return"$"+Number(e).toFixed(2)}function s(e,t){var n=l("waBtn");if(n&&n.href)try{var r=n.href.split("text=");if(r.length<2)return;var o=decodeURIComponent(r[1]);o=o.replace(/(Quoted (?:fixed )?price: )\$[0-9]+(?:\.[0-9]{2})?/,function(t,n){return n+"$"+e.toFixed(2)}),t&&-1===o.indexOf("Meet & Greet")&&(o+=" Meet & Greet (+$50)"),t||(o=o.replace(" Meet & Greet (+$50)","")),n.href="https://wa.me/19296984146?text="+encodeURIComponent(o)}catch(e){}}function c(){var e=l("resDet");return!(!e||-1===e.innerHTML.indexOf("Meet &amp; Greet:"))}function d(){var e=l("resDet"),t=l("resAmt");if(e&&t)if(r.checked&&!c()){var n=window.__ejvParseAmt(t.textContent);if(isNaN(n)||n<=0)return;var o=n+50;t.textContent=u(o),e.innerHTML=e.innerHTML+"<br>Meet &amp; Greet: +$50",s(o,!0)}else if(!r.checked&&c()){var a=window.__ejvParseAmt(t.textContent);if(isNaN(a)||a<=50)return;var i=a-50;t.textContent=u(i),e.innerHTML=e.innerHTML.replace("<br>Meet &amp; Greet: +$50",""),s(i,!1)}}}(),function(){if(!window.__ejvTip){window.__ejvTip=!0;var e=[12,18,20,0],t=12,n=null,r=null,o=[],a="",i=0,l=setInterval(function(){i++,!function(){var a=c("ejvBook"),i=c("ejvPayBtn");if(!a||!i||c("ejvTip"))return!!c("ejvTip");if(!document.getElementById("ejvTipCss")){var l=document.createElement("style");l.id="ejvTipCss",l.textContent="#ejvTip{margin-top:16px}#ejvTip .q{font-size:13px;font-weight:600;margin:0 0 4px}#ejvTip .opt{font-size:12.5px;color:#6b6558;margin:0 0 8px}#ejvTip .row{display:flex;gap:8px}#ejvTip button{flex:1;padding:11px 0;border:1px solid #cfc9ba;border-radius:999px;background:#fff;font-size:15px;font-weight:700;cursor:pointer;color:#111}#ejvTip button.on{background:#E8B33D;border-color:#E8B33D}#ejvTipSum{font-size:13.5px;font-weight:600;text-align:center;margin:10px 0 0}",document.head.appendChild(l)}(n=document.createElement("div")).id="ejvTip",n.innerHTML='<p class="q">Add a tip for your driver?</p><p class="opt">Optional — you can change it or remove it.</p><div class="row">'+e.map(function(e){return'<button type="button" data-pct="'+e+'">'+(0===e?"No tip":e+"%")+"</button>"}).join("")+'</div><p id="ejvTipSum"></p>',a.insertBefore(n,i),r=c("ejvTipSum"),(o=Array.prototype.slice.call(n.querySelectorAll("button[data-pct]"))).forEach(function(e){e.addEventListener("click",function(){t=Number(e.getAttribute("data-pct")),f()})});var u=c("ejvMeetGreet");return u&&u.addEventListener("change",f),f(),!0}()?i>40&&clearInterval(l):(h(),i>8&&clearInterval(l))},400);setInterval(h,1500);var u=window.fetch;if(u&&!u.__ejvTipW){var s=function(e,n){try{if("string"==typeof e&&-1!==e.indexOf("createcheckout")&&n&&"string"==typeof n.body){var r=JSON.parse(n.body);r.tipPercent=t,n=Object.assign({},n,{body:JSON.stringify(r)})}}catch(e){}return u.call(this,e,n)};s.__ejvTipW=!0,window.fetch=s}}function c(e){return document.getElementById(e)}function d(e){return"$"+Number(e).toFixed(2)}function p(e){return Math.round(100*e)/100}function v(){var e=window.EJV_QUOTE,t=c("ejvMeetGreet");if(e&&Number(e.total)>0)return Number(e.total);var n=c("resAmt");if(n){var r=window.__ejvParseAmt(n.textContent);if(!isNaN(r)&&r>0)return r}return 0}function f(){if(n){var e,a=v(),i=(e=v())>0?p(e*t/100):0,l=p(a+i);if(o.forEach(function(e){var n=Number(e.getAttribute("data-pct"))===t;e.classList.toggle("on",n),e.setAttribute("aria-pressed",n?"true":"false")}),a>0){n.style.display="block",r.textContent=t>0?"Tip ("+t+"%): "+d(i)+" · Total to pay: "+d(l):"No tip · Total to pay: "+d(l);var u=c("ejvPayBtn");u&&!u.disabled&&(u.textContent="Book & Pay "+d(l))}else n.style.display="none"}}function h(){if(window.EJV_BOOKING&&window.EJV_BOOKING.refresh&&!window.EJV_BOOKING.__ejvTipW){var e=window.EJV_BOOKING.refresh;window.EJV_BOOKING.refresh=function(){var t=e.apply(this,arguments);return f(),t},window.EJV_BOOKING.__ejvTipW=!0}var n,r=(n=c("ejvMeetGreet"),v()+"|"+(n&&n.checked?1:0)+"|"+t);r!==a&&(a=r,f())}}();
;window.EJV_EMBED_START=function(e){var d=document.getElementById("ejvBook"),t=document.getElementById("ejvPayBtn"),n="ejvEmbeddedMount";function o(){var e=document.getElementById("ejvEmbeddedCheckout");if(e&&(e.style.display="none"),d)for(var n=0;n<d.children.length;n++)"ejvEmbeddedCheckout"!==d.children[n].id&&(d.children[n].style.display="");t&&(t.disabled=!1,t.textContent=t.getAttribute("data-label")||"Book & Pay")}try{if(!(d&&e&&e.clientSecret&&e.publishableKey))throw new Error("embedded unavailable");var r=document.getElementById("ejvEmbeddedCheckout");r||((r=document.createElement("div")).id="ejvEmbeddedCheckout",r.innerHTML='<button type="button" id="ejvEmbeddedBack" style="background:none;border:0;color:#8a6d1f;font-size:14px;font-weight:700;cursor:pointer;padding:0;margin:0 0 10px">&#8592; Back to my details</button><div id="'+n+'"></div>',d.appendChild(r),r.querySelector("#ejvEmbeddedBack").addEventListener("click",function(){if(window.__ejvEmbedded&&window.__ejvEmbedded.destroy){try{window.__ejvEmbedded.destroy()}catch(e){}window.__ejvEmbedded=null}var e=document.getElementById(n);e&&(e.innerHTML=""),o()}));for(var i=0;i<d.children.length;i++)d.children[i].style.display="ejvEmbeddedCheckout"===d.children[i].id?"block":"none";return r.scrollIntoView({behavior:"smooth",block:"start"}),(window.Stripe?Promise.resolve():new Promise(function(e,d){var t=document.createElement("script");t.src="https://js.stripe.com/v3",t.onload=function(){e()},t.onerror=function(){d(new Error("stripe.js"))},document.head.appendChild(t)})).then(function(){var d=window.Stripe(e.publishableKey),t=d.initEmbeddedCheckout||d.createEmbeddedCheckoutPage;if(!t)throw new Error("no embedded api");return t.call(d,{clientSecret:e.clientSecret})}).then(function(e){window.__ejvEmbedded=e,e.mount("#"+n)}).catch(function(e){throw o(),e})}catch(e){return o(),Promise.reject(e)}};

/* EJV — Indicador de carga del pago (24-dic-2026).
 * Overlay con spinner desde el clic en Book & Pay hasta que el formulario
 * de Stripe aparece dentro de #ejvEmbeddedMount, o hasta que el handler
 * reporta un error. Red de seguridad: se oculta solo a los 60 s. */
window.EJV_PAY_LOADING = function (on) {
  var el = document.getElementById('ejvPayLoading');
  if (!on) {
    if (el) el.style.display = 'none';
    if (window.__ejvPayLoadTimer) { clearInterval(window.__ejvPayLoadTimer); window.__ejvPayLoadTimer = null; }
    return;
  }
  if (!el) {
    var st = document.createElement('style');
    st.textContent = '@keyframes ejvPaySpin{to{transform:rotate(360deg)}}';
    document.head.appendChild(st);
    el = document.createElement('div');
    el.id = 'ejvPayLoading';
    el.setAttribute('style', 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:999999;display:flex;align-items:center;justify-content:center;padding:20px');
    el.innerHTML = '<div style="background:#fff;border-radius:14px;padding:26px 30px;text-align:center;max-width:320px;box-shadow:0 10px 40px rgba(0,0,0,.3)">' +
      '<div style="width:42px;height:42px;margin:0 auto 14px;border:4px solid #e5e0cf;border-top-color:#8a6d1f;border-radius:50%;animation:ejvPaySpin .8s linear infinite"></div>' +
      '<div style="font-size:16px;font-weight:700;color:#222">Connecting to secure payment\u2026</div>' +
      '<div style="font-size:13px;color:#666;margin-top:6px">This can take a few seconds \u2014 please don\'t close the page.</div></div>';
    document.body.appendChild(el);
  }
  el.style.display = 'flex';
  if (window.__ejvPayLoadTimer) clearInterval(window.__ejvPayLoadTimer);
  var started = Date.now();
  window.__ejvPayLoadTimer = setInterval(function () {
    var mount = document.getElementById('ejvEmbeddedMount');
    if ((mount && mount.querySelector('iframe')) || Date.now() - started > 6e4) {
      window.EJV_PAY_LOADING(0);
    }
  }, 300);
};
/* EJV — Precio automático + sello MOST CHOSEN (preparado 29-dic-2026, NO publicado).
 * Bloque AÑADIDO al final del bundle en vivo @dba1677 — no modifica ni una
 * línea del código existente.
 *
 * 1) PRECIO AUTOMÁTICO: cuando el formulario queda completo (recogida,
 *    destino, fecha y hora), el precio aparece solo, sin apretar
 *    «Get My Price». Este bloque NO calcula nada: hace un clic programático
 *    sobre el MISMO botón #goBtn, así que corre el handler manual de siempre,
 *    con las mismas tarifas, el mismo recargo nocturno, la misma regla de
 *    40 minutos y el mismo render. El botón queda como respaldo para
 *    recalcular a mano. Igual que el clic manual, cotizar NO crea reserva
 *    ni llama al checkout: la reserva sigue naciendo solo en «Book & Pay».
 * 2) MOST CHOSEN: añade el texto «★ MOST CHOSEN» a la etiqueta visible de la
 *    opción SUV Premier del selector de vehículo. Solo es texto de la
 *    etiqueta: el value «suv» y todo el payload quedan intactos. */
(function () {
  if (window.__ejvAutoQuote) return;
  window.__ejvAutoQuote = true;

  function el(id) { return document.getElementById(id); }
  function val(id) { var e = el(id); return e ? String(e.value || "").trim() : ""; }

  /* --- 2) Sello MOST CHOSEN en la opción SUV Premier --- */
  var sel = el("vehicle");
  if (sel && sel.options) {
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === "suv" && sel.options[i].textContent.indexOf("MOST CHOSEN") < 0) {
        sel.options[i].textContent += " ★ MOST CHOSEN";
      }
    }
  }

  /* --- 1) Precio automático --- */
  var FIELDS = { pickup: 1, dropoff: 1, date: 1, time: 1, vehicle: 1, pax: 1, hours: 1, carseat: 1, stop: 1, ejvRtPickup: 1, ejvRtDropoff: 1, ejvRtDate: 1, ejvRtTime: 1 };
  var ACS = { acPickup: 1, acDropoff: 1, acStop: 1, acRetPickup: 1, acRetDropoff: 1 };
  var timer = null, lastSig = "";

  function curMode() {
    if (window.mode === "rt" || (el("ejvTabRt") && el("ejvTabRt").classList.contains("on"))) return "rt";
    var hw = el("hoursWrap");
    return (hw && !hw.classList.contains("hidden")) ? "hr" : "p2p";
  }

  function complete() {
    var d = val("date"), t = val("time");
    if (!d || !t) return false;
    if (isNaN(new Date(d + "T" + t + ":00").getTime())) return false; /* fecha/hora a medias: no disparar */
    var m = curMode();
    if (m === "hr") return !!val("pickup");
    if (!val("pickup") || !val("dropoff")) return false;
    if (m === "rt") return !!(val("ejvRtPickup") && val("ejvRtDropoff") && val("ejvRtDate") && val("ejvRtTime"));
    return true;
  }

  function sig() {
    var cs = el("carseat");
    return [curMode(), val("pickup"), val("dropoff"), val("date"), val("time"), val("vehicle"),
      val("pax"), val("hours"), val("stop"), val("ejvRtPickup"), val("ejvRtDropoff"),
      val("ejvRtDate"), val("ejvRtTime"), (cs && cs.checked) ? "1" : "0"].join("|");
  }

  function tryAuto() {
    var b = el("goBtn");
    if (!b || b.disabled) return;          /* ya hay una cotización corriendo */
    if (!complete()) return;               /* formulario incompleto: no hacer nada (sin errores) */
    var s = sig();
    if (s === lastSig) return;             /* nada cambió desde la última cotización automática */
    lastSig = s;
    b.click();                             /* EXACTAMENTE el mismo handler que el clic manual */
  }

  function schedule(ms) { clearTimeout(timer); timer = setTimeout(tryAuto, ms); }

  document.addEventListener("change", function (e) {
    if (!e.target || !FIELDS[e.target.id]) return;
    if (e.target.id === "vehicle") {
      /* Con precio ya en pantalla, el propio bundle re-renderiza al cambiar
       * el vehículo sin recalcular la ruta: no duplicar ese camino. */
      var rb = el("resBox"), ra = el("resAmt");
      if (rb && rb.style.display === "block" && ra && ra.textContent) return;
    }
    schedule(400);
  });
  document.addEventListener("input", function (e) {
    if (e.target && FIELDS[e.target.id]) schedule(1200);
  });
  document.addEventListener("click", function (e) {
    var t = e.target, n = 0;
    while (t && n < 6) {                   /* clic en una sugerencia del autocompletado */
      if (ACS[t.id]) { schedule(500); return; }
      t = t.parentNode; n++;
    }
    if (e.target && (e.target.id === "tabP2p" || e.target.id === "tabHr" || e.target.id === "ejvTabRt")) schedule(600);
  });
})();

/* ============================================================================
 * EJV — Parseo de montos seguro ante formato español (parche 29-dic-2026,
 * NO publicado). Bloque AÑADIDO al final del bundle en vivo @6ffa64c.
 *
 * PROBLEMA: en la versión en español del sitio, una capa de traducción
 * reescribe los textos del DOM y el monto de #resAmt queda como «60,00 $»
 * (coma decimal). El bundle volvía a LEER ese texto con un parser que solo
 * entiende el formato de EE. UU. (quita todo lo que no sea dígito o punto),
 * así que «60,00» se convertía en 6000. Resultado: la línea de propina y el
 * botón de pago mostraban 100× el monto real («Propina (12%): $720.00 ·
 * Total a pagar: $6720.00» en un viaje de $60.00). El cargo real NUNCA estuvo
 * mal: el backend recalcula desde las piernas (millas/minutos) y solo recibe
 * el tipPercent; Stripe mostró USD 67.20 correctos.
 *
 * SOLUCIÓN: un único parser tolerante a ambos formatos, window.__ejvParseAmt,
 * y los 5 sitios del bundle que parseaban #resAmt pasan a llamarlo (ver
 * CHANGES.md). Para textos en formato EE. UU. («$60.00», «$180.35»,
 * «$1,234.56») el resultado es IDÉNTICO al parser anterior: no cambia ningún
 * precio, ninguna fórmula, ningún payload.
 *
 * Reglas del parser:
 *  - Si hay punto y coma, el separador MÁS A LA DERECHA es el decimal y el
 *    otro es de miles: «1.234,56» → 1234.56 · «1,234.56» → 1234.56.
 *  - Si solo hay coma y es UNA coma con 1–2 dígitos detrás al final, es coma
 *    decimal: «60,00» → 60 · «60,5» → 60.5. Si no, son miles: «1,234» → 1234.
 *  - Si solo hay puntos (o ninguno), se interpreta como siempre (EE. UU.).
 *  - Sin dígitos → NaN (mismo contrato que parseFloat: los llamadores ya
 *    tratan NaN como «sin monto»).
 *
 * NOTA DE TIEMPOS: los 5 sitios parcheados corren SOLO tras eventos u
 * observadores posteriores a la carga completa del bundle (MutationObserver
 * sobre #resBox/#resDet, setInterval de 1500 ms de la propina, cambios del
 * checkbox de Meet & Greet), así que este helper —definido al final, durante
 * la evaluación inicial— siempre existe cuando se le llama.
 * ========================================================================== */
(function () {
  if (window.__ejvParseAmt) return;
  window.__ejvParseAmt = function (txt) {
    var s = String(txt == null ? "" : txt).replace(/[^0-9.,]/g, "");
    if (!s) return NaN;
    var d = s.lastIndexOf("."), c = s.lastIndexOf(",");
    if (d > -1 && c > -1) {
      if (c > d) s = s.replace(/\./g, "").replace(",", ".");
      else s = s.replace(/,/g, "");
    } else if (c > -1) {
      var p = s.split(",");
      if (p.length === 2 && p[1].length >= 1 && p[1].length <= 2) s = p[0] + "." + p[1];
      else s = s.replace(/,/g, "");
    } else if (d > -1 && s.indexOf(".") !== d) {
      var q = s.split(".");
      s = q.slice(0, -1).join("") + "." + q[q.length - 1];
    }
    var v = parseFloat(s);
    return isNaN(v) ? NaN : v;
  };
})();

/* ============================================================================
 * EJV — Rediseño del cotizador: filas de vehículos con foto (maqueta aprobada
 * por Ender el 29-dic-2026, «Esto me encanta»). Bloque AÑADIDO al final del
 * bundle en vivo (base bundle-mgfix.js: spinner + precio automático + parser
 * __ejvParseAmt + arreglo de la base de propina con Meet & Greet).
 *
 * QUÉ HACE (solo presentación y cableado sobre los MISMOS inputs/lógica):
 *  1) window.__ejvRowHtml(key, rate, priceText, selected): genera el HTML de
 *     cada fila de vehículo (foto completa, nombre + sello, modelo, capacidad,
 *     precio a la derecha y botón Select/Selected ✓). El render lo sigue
 *     haciendo la función G() del bundle (parcheada en 3 sitios exactos, ver
 *     build-rows.js): mismo orden de cálculo, mismos totales, mismo clic
 *     (data-v) que cambia el vehículo. Si este bloque faltara, G() cae a la
 *     fila plana de siempre (respaldo incluido en el parche).
 *  2) CSS del rediseño (pestañas segmentadas doradas, filas, píldoras de
 *     terminal, selector de aeropuerto, barra inferior fija, tarjeta de
 *     asegurado) con los selectores y valores de la maqueta, en la paleta
 *     negro/dorado de EJV (no el blanco/azul de ServyRides).
 *  3) Pestaña «Delivery»: se muestra DESHABILITADA. El cotizador actual no
 *     tiene modo ni tarifas de delivery; no se inventa ninguna lógica.
 *     Decisión abierta para Ender (ver PREP.md).
 *  4) Selector de aeropuerto (JFK / LaGuardia / Newark) + píldoras de
 *     terminal con la línea «Your pickup point». El selector escribe el
 *     aeropuerto en el MISMO input #pickup (places.pickup = null → la ruta
 *     se cotiza por dirección, igual que si el cliente lo escribe y no elige
 *     sugerencia) y dispara «change» para que el precio automático reaccione.
 *     La terminal elegida viaja en el campo EXISTENTE «notas» del payload de
 *     checkout (wrapper de fetch, el mismo patrón que Meet & Greet y la
 *     propina): sin campos nuevos, sin cambios de backend. Solo se añade si
 *     la recogida sigue siendo ese aeropuerto.
 *  5) Notas del formulario de la maqueta, línea de confianza y tarjeta
 *     «Licensed & Insured» (Licencia TLC 6036320 · Hereford Insurance
 *     Company, póliza PCA1385518-0) tras el cotizador.
 *  6) Barra inferior fija con el vehículo elegido y su total: aparece solo
 *     cuando ya hay cotización (EJV_QUOTE), y su «Continue» baja al panel
 *     de reserva #ejvBook (o dispara «Get My Price» si aún no hay precio).
 *     Al aparecer las filas con precio, el <select> de vehículo se oculta
 *     (las filas SON el selector, como en la maqueta); el <select> queda en
 *     el DOM y sigue siendo la fuente que leen la lógica y EJV_QUOTE, y
 *     reaparece si la cotización se limpia.
 *
 * NO cambia: tarifas, fórmulas, payload (salvo la nota de terminal dentro
 * del campo notas existente), EJV_QUOTE, la regla de 40 minutos, ni ningún
 * texto de precios. Los nombres de vehículo salen de RATES (la misma fuente
 * que ve el panel); la maqueta decía «SUV Elite» / «XL Comfort» — ver la
 * nota de nombres en PREP.md.
 * ========================================================================== */
(function () {
  if (window.__ejvRows) return;
  window.__ejvRows = true;

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function fire(elm, type) {
    try {
      if (typeof Event !== "undefined") elm.dispatchEvent(new Event(type, { bubbles: true }));
      else elm.dispatchEvent({ type: type });
    } catch (e) {
      try { elm.dispatchEvent({ type: type }); } catch (e2) {}
    }
  }

  /* ---------- 1) Filas de vehículos con foto ---------- */
  var CDN = "https://cdn.jsdelivr.net/gh/ejvblackcarservice/ejv-assets@3e5a3f1603383d29d236b63363b35a76903dfa85/fleet/";
  var PAX_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d9a94f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
  var WCH_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d9a94f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2"/><path d="M12 7v5h5l2.5 5"/><path d="M15.5 20.5a5.5 5.5 0 1 1-7.6-7"/></svg>';
  var VEH = {
    firstclass: { img: "suv-first-class.jpg", model: "Cadillac Escalade or similar", cap: "Up to 6 passengers", icon: PAX_SVG, alt: "Cadillac Escalade — EJV SUV First Class, waiting at JFK Terminal 4 arrivals" },
    suv:        { img: "suv-premier.jpg", model: "Chevrolet Suburban", cap: "Up to 6 passengers", icon: PAX_SVG, badge: "★ MOST CHOSEN", alt: "2025 Chevrolet Suburban — EJV SUV Premier, black luxury SUV" },
    sedan:      { img: "luxury-sedan.jpg", model: "Tesla Model Y or similar", cap: "Up to 3 passengers", icon: PAX_SVG, alt: "Black Tesla — EJV Luxury Sedan" },
    xl:         { img: "xl-comfort.jpg", model: "Toyota Highlander or similar", cap: "Up to 5 passengers", icon: PAX_SVG, alt: "Toyota Highlander — EJV XL Comfort SUV" },
    economy:    { img: "economy-sedan.jpg", model: "Sedan", cap: "Up to 3 passengers", icon: PAX_SVG, alt: "Black Tesla sedan — EJV Economy Sedan" },
    wheelchair: { img: "wheelchair-van.jpg", model: "Wheelchair accessible van with ramp", cap: "Up to 3 + wheelchair", icon: WCH_SVG, alt: "Black Chrysler Pacifica with wheelchair ramp deployed — EJV Wheelchair Van" }
  };
  window.__ejvRowHtml = function (key, rate, priceText, selected) {
    var d = VEH[key] || {};
    var badge = d.badge ? '<span class="ejv-vrow-badge">' + d.badge + "</span>" : "";
    return '<div class="ejv-vrow' + (selected ? " selected" : "") + '" data-v="' + key + '" role="button" tabindex="0" aria-pressed="' + (selected ? "true" : "false") + '">' +
      '<div class="ejv-vrow-thumb"><img src="' + CDN + (d.img || "") + '" alt="' + esc(d.alt || "") + '" loading="lazy"></div>' +
      '<div class="ejv-vrow-info"><p class="ejv-vrow-name">' + esc(rate && rate.name) + badge + '</p>' +
      '<p class="ejv-vrow-model">' + esc(d.model || "") + '</p>' +
      '<p class="ejv-vrow-cap">' + (d.icon || "") + esc(d.cap || "") + "</p></div>" +
      '<div class="ejv-vrow-side"><span class="ejv-vrow-price">' + priceText + '</span>' +
      '<span class="ejv-vrow-per">total · approx.</span>' +
      '<button type="button" class="ejv-vrow-select" tabindex="-1">' + (selected ? "Selected ✓" : "Select") + "</button></div></div>";
  };

  /* ---------- 2) CSS del rediseño (valores de la maqueta aprobada) ---------- */
  var CSS = [
    /* Pestañas: control segmentado, activo dorado; orden de la maqueta */
    "#ejvQuote .tabs{gap:6px;background:#101012;border:1px solid #2a2a2e;border-radius:12px;padding:5px;margin-bottom:18px}",
    "#ejvQuote .tabs button{border:none;background:transparent;border-radius:9px;min-height:40px;padding:9px 2px;white-space:nowrap}",
    "#ejvQuote .tabs button.on{background:linear-gradient(180deg,var(--gold-2,#e6c877),var(--gold,#c9a24b) 55%,#b9862f);color:#1a1405}",
    "#tabP2p{order:1}#ejvTabRt{order:2}#tabHr{order:3}#ejvTabDelivery{order:4;opacity:.45;cursor:not-allowed}",
    /* Selector de aeropuerto */
    ".ejv-ap-switch{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#101012;border:1px solid var(--line,#2a2a2e);border-radius:12px;padding:5px;margin-top:10px}",
    ".ejv-ap-btn{border:none;background:transparent;color:var(--muted,#a8a29a);font-size:13.5px;font-weight:700;border-radius:9px;padding:8px 2px;min-height:38px;white-space:nowrap;cursor:pointer;font-family:inherit}",
    ".ejv-ap-btn.on{background:linear-gradient(180deg,var(--gold-2,#e6c877),var(--gold,#c9a24b) 55%,#b9862f);color:#1a1405}",
    ".ejv-ap-hint{color:var(--muted,#a8a29a);font-size:12.5px;margin:7px 2px 0}",
    /* Terminal: píldoras + punto de recogida */
    "#ejvTerm{margin-top:16px}",
    ".ejv-term-label{font-size:13px;font-weight:700;margin:0 0 9px;color:var(--txt,#f4f1ea)}",
    ".ejv-term-label span{color:var(--muted,#a8a29a);font-weight:500}",
    ".ejv-pills{display:flex;gap:8px;flex-wrap:wrap}",
    ".ejv-pill{min-width:52px;padding:9px 0;border-radius:999px;background:#101012;border:1.5px solid var(--line,#2a2a2e);color:var(--txt,#f4f1ea);font-size:15px;font-weight:700;cursor:pointer;font-family:inherit;min-height:44px}",
    ".ejv-pill.active{background:linear-gradient(180deg,var(--gold-2,#e6c877),var(--gold,#c9a24b) 55%,#b9862f);border-color:var(--gold,#c9a24b);color:#1a1405}",
    ".ejv-pickup-point{color:var(--muted,#a8a29a);font-size:13.5px;margin:10px 0 0}",
    ".ejv-pickup-point b{color:var(--gold-2,#e6c877);font-weight:700}",
    /* Encabezado + filas de vehículos */
    ".ejv-veh-head{margin-top:18px;padding-top:16px;border-top:1px solid var(--line,#2a2a2e)}",
    "#ejvVehList .ejv-veh-head h2{font-family:'Marcellus',Georgia,serif;font-weight:400;font-size:24px;margin:0;line-height:1.15;text-align:left;color:var(--txt,#f4f1ea);letter-spacing:.01em}",
    ".ejv-veh-head p{font-size:11px;font-weight:700;letter-spacing:.16em;color:var(--gold,#c9a24b);text-transform:uppercase;margin:5px 0 0}",
    ".ejv-vrows{display:flex;flex-direction:column;gap:10px;margin-top:14px}",
    ".ejv-vrow{display:flex;align-items:center;gap:12px;background:#1b1b1e;border:1.5px solid var(--line,#2a2a2e);border-radius:14px;padding:10px 12px 10px 10px;cursor:pointer}",
    ".ejv-vrow.selected{border-color:var(--gold,#c9a24b);background:rgba(201,162,75,.07);box-shadow:0 0 0 1px var(--gold,#c9a24b)}",
    ".ejv-vrow-thumb{flex:none;width:118px;height:82px;background:#000;border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center}",
    ".ejv-vrow-thumb img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}",
    ".ejv-vrow-info{flex:1;min-width:0}",
    ".ejv-vrow-name{font-size:15px;font-weight:800;letter-spacing:.02em;text-transform:uppercase;margin:0;line-height:1.25;color:var(--txt,#f4f1ea)}",
    ".ejv-vrow-badge{display:inline-block;vertical-align:2px;margin-left:7px;background:linear-gradient(180deg,var(--gold-2,#e6c877),var(--gold,#c9a24b));color:#1a1405;font-size:9.5px;font-weight:800;letter-spacing:.08em;padding:3px 7px;border-radius:999px;white-space:nowrap}",
    ".ejv-vrow-model{color:var(--muted,#a8a29a);font-size:13px;margin:2px 0 0}",
    ".ejv-vrow-cap{display:flex;align-items:center;gap:6px;color:var(--muted,#a8a29a);font-size:12.5px;margin:4px 0 0}",
    ".ejv-vrow-cap svg{flex:none}",
    ".ejv-vrow-side{flex:none;text-align:right}",
    ".ejv-vrow-price{font-size:19px;font-weight:800;letter-spacing:-.01em;white-space:nowrap;color:var(--txt,#f4f1ea)}",
    ".ejv-vrow-per{display:block;font-size:11px;color:var(--muted,#a8a29a);margin-top:1px}",
    ".ejv-vrow-select{margin-top:7px;min-height:36px;padding:7px 16px;border-radius:999px;font-size:13.5px;font-weight:800;background:transparent;color:var(--gold-2,#e6c877);border:1.5px solid var(--gold,#c9a24b);cursor:pointer;font-family:inherit}",
    ".ejv-vrow.selected .ejv-vrow-select{background:linear-gradient(180deg,var(--gold-2,#e6c877),var(--gold,#c9a24b) 55%,#b9862f);color:#1a1405;border-color:transparent}",
    /* Notas del formulario */
    ".ejv-form-notes{text-align:center;margin-top:16px}",
    ".ejv-form-notes p{color:var(--muted,#a8a29a);font-size:13px;margin:0 0 4px}",
    ".ejv-form-notes p b{color:var(--txt,#f4f1ea);font-weight:600}",
    ".ejv-form-notes .ejv-auto{color:var(--gold-2,#e6c877);font-weight:600}",
    /* Confianza + asegurado (fuera del cotizador: colores literales de la maqueta) */
    "#ejvTrustWrap{max-width:640px;margin:0 auto}",
    ".ejv-trust{text-align:center;margin:22px 4px 0;font-size:12px;font-weight:800;letter-spacing:.14em;color:#a8a49b}",
    ".ejv-trust span{color:#d9a94f}",
    ".ejv-insured{margin-top:14px;background:#141416;border:1px solid #2a2a2e;border-radius:18px;padding:16px 18px;display:flex;gap:14px;align-items:flex-start;color:#f4f1ea}",
    ".ejv-insured svg{flex:none;margin-top:2px}",
    ".ejv-insured h3{font-size:15.5px;margin:0 0 4px;font-weight:700}",
    ".ejv-insured p{color:#a8a49b;font-size:13.5px;margin:0;line-height:1.45}",
    /* Barra inferior fija */
    "#ejvBar{position:fixed;left:0;right:0;bottom:0;z-index:99990;background:rgba(16,16,18,.96);border-top:1px solid #2a2a2e;padding:12px 16px}",
    ".ejv-bar-inner{max-width:640px;margin:0 auto;display:flex;align-items:center;gap:14px}",
    ".ejv-bar-info{flex:1;min-width:0}",
    ".ejv-bar-veh{font-weight:700;font-size:15.5px;color:#f4f1ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".ejv-bar-pr{color:#d9a94f;font-weight:800;font-size:17px}",
    ".ejv-bar-pr small{color:#a8a49b;font-weight:500;font-size:12px}",
    ".ejv-continue{flex:none;border:none;border-radius:12px;background:linear-gradient(180deg,#f0c268,#d9a94f 55%,#b9862f);color:#1a1405;font-size:16.5px;font-weight:800;padding:13px 26px;cursor:pointer;font-family:inherit;min-height:44px}",
    "@media (max-width:420px){.ejv-vrow-thumb{width:96px;height:72px}.ejv-vrow{gap:10px;padding:9px 10px 9px 9px}.ejv-vrow-price{font-size:17px}.ejv-vrow-name{font-size:13.5px}}"
  ].join("\n");

  /* ---------- 3) Aeropuertos y terminales (datos de la maqueta) ---------- */
  var AIRPORTS = {
    jfk: { name: "JFK Airport", full: "John F. Kennedy International Airport", short: "JFK", terminals: ["1", "4", "5", "6", "8"], def: "4" },
    lga: { name: "LaGuardia Airport", full: "LaGuardia Airport", short: "LaGuardia", terminals: ["A", "B", "C", "D"], def: "B" },
    ewr: { name: "Newark Airport", full: "Newark Liberty International Airport", short: "Newark", terminals: ["A", "B", "C"], def: "B" }
  };
  var apState = { airport: "jfk", terminal: "4" };
  function detectAirport(t) {
    t = String(t || "");
    if (/kennedy|\bjfk\b/i.test(t)) return "jfk";
    if (/la\s?guardia|\blga\b/i.test(t)) return "lga";
    if (/newark|\bewr\b/i.test(t)) return "ewr";
    return null;
  }

  /* ---------- 4) La terminal viaja en el campo «notas» existente ---------- */
  var ofetch = window.fetch;
  if (ofetch && !ofetch.__ejvTermW) {
    var wf = function (url, opts) {
      try {
        if (typeof url === "string" && url.indexOf("createcheckout") > -1 && opts && typeof opts.body === "string" && apState.terminal) {
          var body = JSON.parse(opts.body);
          var a = detectAirport(body.recogida);
          if (a && a === apState.airport) {
            var line = "Pickup terminal: " + AIRPORTS[a].short + " · Terminal " + apState.terminal;
            var notas = String(body.notas || "");
            if (notas.indexOf("Pickup terminal:") < 0) {
              body.notas = notas ? notas + "\n" + line : line;
              opts = Object.assign({}, opts, { body: JSON.stringify(body) });
            }
          }
        }
      } catch (e) {}
      return ofetch.call(this, url, opts);
    };
    wf.__ejvTermW = true;
    window.fetch = wf;
  }

  /* ---------- 5) DOM: pestañas, selector, terminal, notas, confianza, barra ---------- */
  var pillEls = [];
  function renderPills() {
    var box = el("ejvTermPills");
    if (!box) return;
    box.innerHTML = "";
    pillEls = [];
    AIRPORTS[apState.airport].terminals.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ejv-pill" + (t === apState.terminal ? " active" : "");
      b.textContent = t;
      b.setAttribute("aria-pressed", t === apState.terminal ? "true" : "false");
      b.setAttribute("data-t", t);
      b.addEventListener("click", function () {
        apState.terminal = t;
        pillEls.forEach(function (p) {
          var on = p.getAttribute("data-t") === t;
          p.classList.toggle("active", on);
          p.setAttribute("aria-pressed", on ? "true" : "false");
        });
        updatePoint();
      });
      box.appendChild(b);
      pillEls.push(b);
    });
  }
  function updatePoint() {
    var p = el("ejvPickupPoint");
    if (p) p.textContent = AIRPORTS[apState.airport].short + " · Terminal " + apState.terminal;
  }
  function setAirport(key) {
    if (!AIRPORTS[key]) return;
    apState.airport = key;
    if (AIRPORTS[key].terminals.indexOf(apState.terminal) < 0) apState.terminal = AIRPORTS[key].def;
    ["jfk", "lga", "ewr"].forEach(function (k) {
      var b = el("ejvAp" + k.charAt(0).toUpperCase() + k.slice(1));
      if (b) {
        b.classList.toggle("on", k === key);
        b.setAttribute("aria-pressed", k === key ? "true" : "false");
      }
    });
    var lbl = el("ejvTermAp");
    if (lbl) lbl.textContent = "— " + AIRPORTS[key].name;
    var term = el("ejvTerm");
    if (term) term.style.display = "block";
    renderPills();
    updatePoint();
  }

  var vehWrapHidden = null;
  function syncVehicleSelect() {
    var list = el("ejvVehList");
    var sel = el("vehicle");
    if (!sel) return;
    var hasRows = !!(list && list.style.display !== "none" && String(list.innerHTML || "").indexOf("ejv-vrow") > -1);
    if (hasRows && !vehWrapHidden) {
      var wrap = sel.parentNode;
      if (wrap && wrap !== el("ejvQuote")) {
        vehWrapHidden = { node: wrap, display: wrap.style.display || "" };
        wrap.style.display = "none";
      }
    } else if (!hasRows && vehWrapHidden) {
      vehWrapHidden.node.style.display = vehWrapHidden.display;
      vehWrapHidden = null;
    }
  }
  function barTick() {
    var bar = el("ejvBar");
    if (!bar) return;
    var q = window.EJV_QUOTE;
    var rb = el("resBox");
    var show = !!(q && Number(q.total) > 0 && rb && rb.style.display !== "none");
    if (show) {
      var nm = "";
      try { if (typeof RATES !== "undefined" && RATES && q.vehiculo && RATES[q.vehiculo]) nm = RATES[q.vehiculo].name; } catch (e) {}
      el("ejvBarVeh").textContent = nm || q.vehiculo || "";
      var ra = el("resAmt");
      el("ejvBarPrice").textContent = ra && ra.textContent.trim() ? ra.textContent.trim() : "$" + Number(q.total).toFixed(2);
      bar.style.display = "block";
    } else {
      bar.style.display = "none";
    }
    syncVehicleSelect();
  }

  function init() {
    var quote = el("ejvQuote");
    if (!quote) return false;

    if (!el("ejvRowsCss")) {
      var st = document.createElement("style");
      st.id = "ejvRowsCss";
      st.textContent = CSS;
      (document.body || document.head).appendChild(st);
    }

    /* Pestaña One way (solo el texto visible; la lógica usa el id) */
    var tp = el("tabP2p");
    if (tp && tp.textContent.trim() === "Point to Point") tp.textContent = "One way";

    /* Pestaña Delivery deshabilitada (sin lógica: decisión abierta) */
    var tabs = null;
    try { tabs = quote.querySelector(".tabs"); } catch (e) {}
    if (!tabs) { try { tabs = document.querySelector(".tabs"); } catch (e) {} }
    if (tabs && !el("ejvTabDelivery")) {
      var db = document.createElement("button");
      db.type = "button";
      db.id = "ejvTabDelivery";
      db.textContent = "Delivery";
      db.disabled = true;
      db.setAttribute("aria-disabled", "true");
      db.title = "Coming soon";
      tabs.appendChild(db);
    }

    /* Selector de aeropuerto, tras el campo de recogida */
    var pk = el("pickup");
    if (pk && !el("ejvApWrap")) {
      var wrap = document.createElement("div");
      wrap.id = "ejvApWrap";
      wrap.innerHTML =
        '<div class="ejv-ap-switch" role="group" aria-label="Pickup airport">' +
        '<button type="button" class="ejv-ap-btn on" id="ejvApJfk" data-ap="jfk" aria-pressed="true">JFK</button>' +
        '<button type="button" class="ejv-ap-btn" id="ejvApLga" data-ap="lga" aria-pressed="false">LaGuardia</button>' +
        '<button type="button" class="ejv-ap-btn" id="ejvApEwr" data-ap="ewr" aria-pressed="false">Newark</button></div>' +
        '<p class="ejv-ap-hint">Tap your pickup airport — the terminals below change to match.</p>';
      var anchor = pk;
      try { anchor = pk.closest(".fieldwrap") || pk; } catch (e) {}
      if (anchor.parentNode) anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
      [["ejvApJfk", "jfk"], ["ejvApLga", "lga"], ["ejvApEwr", "ewr"]].forEach(function (pair) {
        var b = el(pair[0]);
        var key = pair[1];
        if (b) b.addEventListener("click", function () {
          setAirport(key);
          var inp = el("pickup");
          if (inp) {
            inp.value = AIRPORTS[key].full;
            try { if (typeof places !== "undefined" && places) places.pickup = null; } catch (e) {}
            fire(inp, "change");
          }
        });
      });
    }

    /* Bloque de terminal, tras el campo de destino (orden de la maqueta) */
    var dw = el("dropWrap");
    if (dw && dw.parentNode && !el("ejvTerm")) {
      var term = document.createElement("div");
      term.id = "ejvTerm";
      term.style.display = "none";
      term.innerHTML =
        '<p class="ejv-term-label">Pickup terminal <span id="ejvTermAp">— JFK Airport</span></p>' +
        '<div class="ejv-pills" id="ejvTermPills"></div>' +
        '<p class="ejv-pickup-point">Your pickup point: <b id="ejvPickupPoint"></b></p>';
      dw.parentNode.insertBefore(term, dw.nextSibling);
      renderPills();
      updatePoint();
    }

    /* La recogida escrita a mano también enciende el bloque de terminal */
    if (!window.__ejvRowsListeners) {
      window.__ejvRowsListeners = true;
      document.addEventListener("input", pickupSync);
      document.addEventListener("change", pickupSync);
    }
    /* Notas del formulario (textos de la maqueta) */
    var rb2 = el("resBox");
    if (rb2 && rb2.parentNode && !el("ejvFormNotes")) {
      var notes = document.createElement("div");
      notes.id = "ejvFormNotes";
      notes.className = "ejv-form-notes";
      notes.innerHTML =
        '<p class="ejv-auto">Prices appear automatically — no button to press.</p>' +
        "<p>Approx. total price — your final price is confirmed before you book.</p>" +
        "<p><b>Free cancellation</b> up to 3 hours before pickup</p>";
      rb2.parentNode.insertBefore(notes, rb2.nextSibling);
    }

    /* Confianza + tarjeta de asegurado, tras el cotizador */
    if (quote.parentNode && !el("ejvTrustWrap")) {
      var tw = document.createElement("div");
      tw.id = "ejvTrustWrap";
      tw.innerHTML =
        '<p class="ejv-trust">BOOKINGS 24/7 <span>·</span> UPFRONT PRICES <span>·</span> PRIVATE TRIPS</p>' +
        '<section class="ejv-insured" id="ejvInsured" aria-label="Licensed and insured">' +
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#d9a94f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>' +
        "<div><h3>Licensed &amp; Insured</h3>" +
        "<p>TLC License No. 6036320 · Insured by Hereford Insurance Company<br>Policy No. PCA1385518-0</p></div></section>";
      quote.parentNode.insertBefore(tw, quote.nextSibling);
    }

    /* Barra inferior fija */
    if (!el("ejvBar")) {
      var bar = document.createElement("div");
      bar.id = "ejvBar";
      bar.style.display = "none";
      bar.setAttribute("role", "region");
      bar.setAttribute("aria-label", "Your selection");
      bar.innerHTML =
        '<div class="ejv-bar-inner"><div class="ejv-bar-info">' +
        '<div class="ejv-bar-veh" id="ejvBarVeh"></div>' +
        '<div class="ejv-bar-pr"><span id="ejvBarPrice"></span> <small>approx. total</small></div></div>' +
        '<button type="button" class="ejv-continue" id="ejvContinue">Continue</button></div>';
      document.body.appendChild(bar);
      var cb = el("ejvContinue");
      if (cb) cb.addEventListener("click", function () {
        var book = el("ejvBook");
        if (book && book.style.display !== "none" && window.EJV_QUOTE) {
          book.scrollIntoView({ behavior: "smooth", block: "start" });
          var n = el("bkName");
          if (n && typeof n.focus === "function") { try { n.focus(); } catch (e) {} }
        } else {
          var b = el("goBtn");
          if (b && !b.disabled) b.click();
        }
      });
      setInterval(barTick, 700);
      barTick();
    }
    return true;
  }

  function pickupSync(e) {
    if (!e.target || e.target.id !== "pickup") return;
    var a = detectAirport(e.target.value);
    var term = el("ejvTerm");
    if (a) {
      if (a !== apState.airport) setAirport(a);
      else if (term) term.style.display = "block";
    } else if (term) term.style.display = "none";
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    var ok = false;
    try { ok = init(); } catch (e) {}
    if (ok || tries > 20) clearInterval(iv);
  }, 300);
  try { if (init()) clearInterval(iv); } catch (e) {}
})();
