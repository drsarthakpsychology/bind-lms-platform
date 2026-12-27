var Gc=0,dl=1,Hc=2;var Ci=1,Wc=2,ms=3,ci=0,nn=1,sn=2,On=0,gs=1,pl=2,ml=3,gl=4,_s=5;var Pn=100,Xc=101,qc=102,Yc=103,Zc=104,Jc=200,hi=201,$c=202,Kc=203,_l=204,xl=205,jc=206,Qc=207,th=208,eh=209,nh=210,ih=211,sh=212,rh=213,ah=214,Qr=0,ta=1,ea=2,is=3,na=4,ia=5,sa=6,ra=7,Ia=0,oh=1,lh=2,In=0,vl=1,yl=2,Ml=3,bl=4,Sl=5,wl=6,Tl=7;var Al=300,ui=301,Ri=302,La=303,Na=304,sr=306,aa=1e3,Dn=1001,oa=1002,Le=1003,ch=1004;var rr=1005;var Ye=1006,Da=1007;var fi=1008;var ln=1009,El=1010,Cl=1011,xs=1012,Ua=1013,Ln=1014,cn=1015,hn=1016,Fa=1017,Oa=1018,vs=1020,Rl=35902,Pl=35899,Il=1021,Ll=1022,un=1023,Un=1026,di=1027,Nl=1028,Ba=1029,pi=1030,za=1031;var ka=1033,ar=33776,or=33777,lr=33778,cr=33779,Va=35840,Ga=35841,Ha=35842,Wa=35843,Xa=36196,qa=37492,Ya=37496,Za=37488,Ja=37489,hr=37490,$a=37491,Ka=37808,ja=37809,Qa=37810,to=37811,eo=37812,no=37813,io=37814,so=37815,ro=37816,ao=37817,oo=37818,lo=37819,co=37820,ho=37821,uo=36492,fo=36494,po=36495,mo=36283,go=36284,ur=36285,_o=36286;var Bs=2300,la=2301,Kr=2302,nl=2303,il=2400,sl=2401,rl=2402;var hh=3200;var xo=0,uh=1,$n="",gn="srgb",zs="srgb-linear",ks="linear",we="srgb";var jr=7680;var fh=519,dh=512,ph=513,mh=514,vo=515,gh=516,_h=517,yo=518,xh=519,vh=35044,Pi=35048;var fr="300 es",En=2e3,ss=2001;function du(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function pu(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Vs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function yh(){let n=Vs("canvas");return n.style.display="block",n}var gc={},rs=null;function Dl(...n){let t="THREE."+n.shift();rs?rs("log",t,...n):console.log(t,...n)}function Mh(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function ie(...n){n=Mh(n);let t="THREE."+n.shift();if(rs)rs("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function se(...n){n=Mh(n);let t="THREE."+n.shift();if(rs)rs("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function Si(...n){let t=n.join(" ");t in gc||(gc[t]=!0,ie(...n))}function bh(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var Sh={[Qr]:ta,[ea]:sa,[na]:ra,[is]:ia,[ta]:Qr,[sa]:ea,[ra]:na,[ia]:is},Fn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var No=Math.PI/180,ca=180/Math.PI;function dr(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(je[n&255]+je[n>>8&255]+je[n>>16&255]+je[n>>24&255]+"-"+je[t&255]+je[t>>8&255]+"-"+je[t>>16&15|64]+je[t>>24&255]+"-"+je[e&63|128]+je[e>>8&255]+"-"+je[e>>16&255]+je[e>>24&255]+je[i&255]+je[i>>8&255]+je[i>>16&255]+je[i>>24&255]).toLowerCase()}function Me(n,t,e){return Math.max(t,Math.min(e,n))}function mu(n,t){return(n%t+t)%t}function Do(n,t,e){return(1-e)*n+e*t}function Ls(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:case Uint8ClampedArray:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function rn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var zl=class zl{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};zl.prototype.isVector2=!0;var pe=zl,yn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let c=i[s+0],l=i[s+1],u=i[s+2],d=i[s+3],h=r[a+0],p=r[a+1],g=r[a+2],y=r[a+3];if(d!==y||c!==h||l!==p||u!==g){let m=c*h+l*p+u*g+d*y;m<0&&(h=-h,p=-p,g=-g,y=-y,m=-m);let f=1-o;if(m<.9995){let A=Math.acos(m),x=Math.sin(A);f=Math.sin(f*A)/x,o=Math.sin(o*A)/x,c=c*f+h*o,l=l*f+p*o,u=u*f+g*o,d=d*f+y*o}else{c=c*f+h*o,l=l*f+p*o,u=u*f+g*o,d=d*f+y*o;let A=1/Math.sqrt(c*c+l*l+u*u+d*d);c*=A,l*=A,u*=A,d*=A}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],c=i[s+1],l=i[s+2],u=i[s+3],d=r[a],h=r[a+1],p=r[a+2],g=r[a+3];return t[e]=o*g+u*d+c*p-l*h,t[e+1]=c*g+u*h+l*d-o*p,t[e+2]=l*g+u*p+o*h-c*d,t[e+3]=u*g-o*d-c*h-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(i/2),u=o(s/2),d=o(r/2),h=c(i/2),p=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=h*u*d+l*p*g,this._y=l*p*d-h*u*g,this._z=l*u*g+h*p*d,this._w=l*u*d-h*p*g;break;case"YXZ":this._x=h*u*d+l*p*g,this._y=l*p*d-h*u*g,this._z=l*u*g-h*p*d,this._w=l*u*d+h*p*g;break;case"ZXY":this._x=h*u*d-l*p*g,this._y=l*p*d+h*u*g,this._z=l*u*g+h*p*d,this._w=l*u*d-h*p*g;break;case"ZYX":this._x=h*u*d-l*p*g,this._y=l*p*d+h*u*g,this._z=l*u*g-h*p*d,this._w=l*u*d+h*p*g;break;case"YZX":this._x=h*u*d+l*p*g,this._y=l*p*d+h*u*g,this._z=l*u*g-h*p*d,this._w=l*u*d-h*p*g;break;case"XZY":this._x=h*u*d-l*p*g,this._y=l*p*d-h*u*g,this._z=l*u*g+h*p*d,this._w=l*u*d+h*p*g;break;default:ie("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],u=e[6],d=e[10],h=i+o+d;if(h>0){let p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(u-c)*p,this._y=(r-l)*p,this._z=(a-s)*p}else if(i>o&&i>d){let p=2*Math.sqrt(1+i-o-d);this._w=(u-c)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+l)/p}else if(o>d){let p=2*Math.sqrt(1+o-i-d);this._w=(r-l)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(c+u)/p}else{let p=2*Math.sqrt(1+d-i-o);this._w=(a-s)/p,this._x=(r+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Me(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,u=e._w;return this._x=i*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-i*l,this._z=r*u+a*l+i*c-s*o,this._w=a*u-i*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,e=Math.sin(e*l)/u,this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},kl=class kl{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(_c.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(_c.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*i),u=2*(o*e-r*s),d=2*(r*i-a*e);return this.x=e+c*l+a*d-o*u,this.y=i+c*u+o*l-r*d,this.z=s+c*d+r*u-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-i*c,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Uo.copy(this).projectOnVector(t),this.sub(Uo)}reflect(t){return this.sub(Uo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};kl.prototype.isVector3=!0;var tt=kl,Uo=new tt,_c=new yn,Vl=class Vl{constructor(t,e,i,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,c,l)}set(t,e,i,s,r,a,o,c,l){let u=this.elements;return u[0]=t,u[1]=s,u[2]=o,u[3]=e,u[4]=r,u[5]=c,u[6]=i,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],u=i[4],d=i[7],h=i[2],p=i[5],g=i[8],y=s[0],m=s[3],f=s[6],A=s[1],x=s[4],b=s[7],E=s[2],C=s[5],V=s[8];return r[0]=a*y+o*A+c*E,r[3]=a*m+o*x+c*C,r[6]=a*f+o*b+c*V,r[1]=l*y+u*A+d*E,r[4]=l*m+u*x+d*C,r[7]=l*f+u*b+d*V,r[2]=h*y+p*A+g*E,r[5]=h*m+p*x+g*C,r[8]=h*f+p*b+g*V,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8];return e*a*u-e*o*l-i*r*u+i*o*c+s*r*l-s*a*c}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8],d=u*a-o*l,h=o*c-u*r,p=l*r-a*c,g=e*d+i*h+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return t[0]=d*y,t[1]=(s*l-u*i)*y,t[2]=(o*i-s*a)*y,t[3]=h*y,t[4]=(u*e-s*c)*y,t[5]=(s*r-o*e)*y,t[6]=p*y,t[7]=(i*c-l*e)*y,t[8]=(a*e-i*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return Si("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Fo.makeScale(t,e)),this}rotate(t){return Si("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Fo.makeRotation(-t)),this}translate(t,e){return Si("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Fo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Vl.prototype.isMatrix3=!0;var oe=Vl,Fo=new oe,xc=new oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vc=new oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gu(){let n={enabled:!0,workingColorSpace:zs,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===we&&(s.r=qn(s.r),s.g=qn(s.g),s.b=qn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===we&&(s.r=ns(s.r),s.g=ns(s.g),s.b=ns(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===$n?ks:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Si("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Si("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[zs]:{primaries:t,whitePoint:i,transfer:ks,toXYZ:xc,fromXYZ:vc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:t,whitePoint:i,transfer:we,toXYZ:xc,fromXYZ:vc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}}),n}var ye=gu();function qn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ns(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Hi,ha=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Hi===void 0&&(Hi=Vs("canvas")),Hi.width=t.width,Hi.height=t.height;let s=Hi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Hi}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Vs("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=qn(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(qn(e[i]/255)*255):e[i]=qn(e[i]);return{data:e,width:t.width,height:t.height}}else return ie("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},_u=0,as=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:_u++}),this.uuid=dr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Oo(s[a].image)):r.push(Oo(s[a]))}else r=Oo(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Oo(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ha.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ie("Texture: Unable to serialize Texture."),{})}var xu=0,Bo=new tt,on=class n extends Fn{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Dn,s=Dn,r=Ye,a=fi,o=un,c=ln,l=n.DEFAULT_ANISOTROPY,u=$n){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=dr(),this.name="",this.source=new as(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new pe(0,0),this.repeat=new pe(1,1),this.center=new pe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new oe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Bo).x}get height(){return this.source.getSize(Bo).y}get depth(){return this.source.getSize(Bo).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){ie(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ie(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Al)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case aa:t.x=t.x-Math.floor(t.x);break;case Dn:t.x=t.x<0?0:1;break;case oa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case aa:t.y=t.y-Math.floor(t.y);break;case Dn:t.y=t.y<0?0:1;break;case oa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};on.DEFAULT_IMAGE=null;on.DEFAULT_MAPPING=Al;on.DEFAULT_ANISOTROPY=1;var Gl=class Gl{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,c=t.elements,l=c[0],u=c[4],d=c[8],h=c[1],p=c[5],g=c[9],y=c[2],m=c[6],f=c[10];if(Math.abs(u-h)<.01&&Math.abs(d-y)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+y)<.1&&Math.abs(g+m)<.1&&Math.abs(l+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(l+1)/2,b=(p+1)/2,E=(f+1)/2,C=(u+h)/4,V=(d+y)/4,v=(g+m)/4;return x>b&&x>E?x<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(x),s=C/i,r=V/i):b>E?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=C/s,r=v/s):E<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),i=V/r,s=v/r),this.set(i,s,r,e),this}let A=Math.sqrt((m-g)*(m-g)+(d-y)*(d-y)+(h-u)*(h-u));return Math.abs(A)<.001&&(A=1),this.x=(m-g)/A,this.y=(d-y)/A,this.z=(h-u)/A,this.w=Math.acos((l+p+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this.w=Me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this.w=Me(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Gl.prototype.isVector4=!0;var Ee=Gl,ua=class extends Fn{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ye,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Ee(0,0,t,e),this.scissorTest=!1,this.viewport=new Ee(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:i.depth},r=new on(s),a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ye,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new as(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},qe=class extends ua{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Gs=class extends on{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=Dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var fa=class extends on{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=Dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Pa=class Pa{constructor(t,e,i,s,r,a,o,c,l,u,d,h,p,g,y,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,c,l,u,d,h,p,g,y,m)}set(t,e,i,s,r,a,o,c,l,u,d,h,p,g,y,m){let f=this.elements;return f[0]=t,f[4]=e,f[8]=i,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=c,f[2]=l,f[6]=u,f[10]=d,f[14]=h,f[3]=p,f[7]=g,f[11]=y,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Pa().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/Wi.setFromMatrixColumn(t,0).length(),r=1/Wi.setFromMatrixColumn(t,1).length(),a=1/Wi.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let h=a*u,p=a*d,g=o*u,y=o*d;e[0]=c*u,e[4]=-c*d,e[8]=l,e[1]=p+g*l,e[5]=h-y*l,e[9]=-o*c,e[2]=y-h*l,e[6]=g+p*l,e[10]=a*c}else if(t.order==="YXZ"){let h=c*u,p=c*d,g=l*u,y=l*d;e[0]=h+y*o,e[4]=g*o-p,e[8]=a*l,e[1]=a*d,e[5]=a*u,e[9]=-o,e[2]=p*o-g,e[6]=y+h*o,e[10]=a*c}else if(t.order==="ZXY"){let h=c*u,p=c*d,g=l*u,y=l*d;e[0]=h-y*o,e[4]=-a*d,e[8]=g+p*o,e[1]=p+g*o,e[5]=a*u,e[9]=y-h*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let h=a*u,p=a*d,g=o*u,y=o*d;e[0]=c*u,e[4]=g*l-p,e[8]=h*l+y,e[1]=c*d,e[5]=y*l+h,e[9]=p*l-g,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let h=a*c,p=a*l,g=o*c,y=o*l;e[0]=c*u,e[4]=y-h*d,e[8]=g*d+p,e[1]=d,e[5]=a*u,e[9]=-o*u,e[2]=-l*u,e[6]=p*d+g,e[10]=h-y*d}else if(t.order==="XZY"){let h=a*c,p=a*l,g=o*c,y=o*l;e[0]=c*u,e[4]=-d,e[8]=l*u,e[1]=h*d+y,e[5]=a*u,e[9]=p*d-g,e[2]=g*d-p,e[6]=o*u,e[10]=y*d+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(vu,t,yu)}lookAt(t,e,i){let s=this.elements;return pn.subVectors(t,e),pn.lengthSq()===0&&(pn.z=1),pn.normalize(),Kn.crossVectors(i,pn),Kn.lengthSq()===0&&(Math.abs(i.z)===1?pn.x+=1e-4:pn.z+=1e-4,pn.normalize(),Kn.crossVectors(i,pn)),Kn.normalize(),Cr.crossVectors(pn,Kn),s[0]=Kn.x,s[4]=Cr.x,s[8]=pn.x,s[1]=Kn.y,s[5]=Cr.y,s[9]=pn.y,s[2]=Kn.z,s[6]=Cr.z,s[10]=pn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],u=i[1],d=i[5],h=i[9],p=i[13],g=i[2],y=i[6],m=i[10],f=i[14],A=i[3],x=i[7],b=i[11],E=i[15],C=s[0],V=s[4],v=s[8],P=s[12],k=s[1],G=s[5],q=s[9],et=s[13],N=s[2],z=s[6],Y=s[10],U=s[14],$=s[3],W=s[7],K=s[11],ot=s[15];return r[0]=a*C+o*k+c*N+l*$,r[4]=a*V+o*G+c*z+l*W,r[8]=a*v+o*q+c*Y+l*K,r[12]=a*P+o*et+c*U+l*ot,r[1]=u*C+d*k+h*N+p*$,r[5]=u*V+d*G+h*z+p*W,r[9]=u*v+d*q+h*Y+p*K,r[13]=u*P+d*et+h*U+p*ot,r[2]=g*C+y*k+m*N+f*$,r[6]=g*V+y*G+m*z+f*W,r[10]=g*v+y*q+m*Y+f*K,r[14]=g*P+y*et+m*U+f*ot,r[3]=A*C+x*k+b*N+E*$,r[7]=A*V+x*G+b*z+E*W,r[11]=A*v+x*q+b*Y+E*K,r[15]=A*P+x*et+b*U+E*ot,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],u=t[2],d=t[6],h=t[10],p=t[14],g=t[3],y=t[7],m=t[11],f=t[15],A=c*p-l*h,x=o*p-l*d,b=o*h-c*d,E=a*p-l*u,C=a*h-c*u,V=a*d-o*u;return e*(y*A-m*x+f*b)-i*(g*A-m*E+f*C)+s*(g*x-y*E+f*V)-r*(g*b-y*C+m*V)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],c=t[2],l=t[6],u=t[10];return e*(a*u-o*l)-i*(r*u-o*c)+s*(r*l-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8],d=t[9],h=t[10],p=t[11],g=t[12],y=t[13],m=t[14],f=t[15],A=e*o-i*a,x=e*c-s*a,b=e*l-r*a,E=i*c-s*o,C=i*l-r*o,V=s*l-r*c,v=u*y-d*g,P=u*m-h*g,k=u*f-p*g,G=d*m-h*y,q=d*f-p*y,et=h*f-p*m,N=A*et-x*q+b*G+E*k-C*P+V*v;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/N;return t[0]=(o*et-c*q+l*G)*z,t[1]=(s*q-i*et-r*G)*z,t[2]=(y*V-m*C+f*E)*z,t[3]=(h*C-d*V-p*E)*z,t[4]=(c*k-a*et-l*P)*z,t[5]=(e*et-s*k+r*P)*z,t[6]=(m*b-g*V-f*x)*z,t[7]=(u*V-h*b+p*x)*z,t[8]=(a*q-o*k+l*v)*z,t[9]=(i*k-e*q-r*v)*z,t[10]=(g*C-y*b+f*A)*z,t[11]=(d*b-u*C-p*A)*z,t[12]=(o*P-a*G-c*v)*z,t[13]=(e*G-i*P+s*v)*z,t[14]=(y*x-g*E-m*A)*z,t[15]=(u*E-d*x+h*A)*z,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,c=t.z,l=r*a,u=r*o;return this.set(l*a+i,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+i,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,u=a+a,d=o+o,h=r*l,p=r*u,g=r*d,y=a*u,m=a*d,f=o*d,A=c*l,x=c*u,b=c*d,E=i.x,C=i.y,V=i.z;return s[0]=(1-(y+f))*E,s[1]=(p+b)*E,s[2]=(g-x)*E,s[3]=0,s[4]=(p-b)*C,s[5]=(1-(h+f))*C,s[6]=(m+A)*C,s[7]=0,s[8]=(g+x)*V,s[9]=(m-A)*V,s[10]=(1-(h+y))*V,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=Wi.set(s[0],s[1],s[2]).length(),o=Wi.set(s[4],s[5],s[6]).length(),c=Wi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Sn.copy(this);let l=1/a,u=1/o,d=1/c;return Sn.elements[0]*=l,Sn.elements[1]*=l,Sn.elements[2]*=l,Sn.elements[4]*=u,Sn.elements[5]*=u,Sn.elements[6]*=u,Sn.elements[8]*=d,Sn.elements[9]*=d,Sn.elements[10]*=d,e.setFromRotationMatrix(Sn),i.x=a,i.y=o,i.z=c,this}makePerspective(t,e,i,s,r,a,o=En,c=!1){let l=this.elements,u=2*r/(e-t),d=2*r/(i-s),h=(e+t)/(e-t),p=(i+s)/(i-s),g,y;if(c)g=r/(a-r),y=a*r/(a-r);else if(o===En)g=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===ss)g=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=En,c=!1){let l=this.elements,u=2/(e-t),d=2/(i-s),h=-(e+t)/(e-t),p=-(i+s)/(i-s),g,y;if(c)g=1/(a-r),y=a/(a-r);else if(o===En)g=-2/(a-r),y=-(a+r)/(a-r);else if(o===ss)g=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=h,l[1]=0,l[5]=d,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=g,l[14]=y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};Pa.prototype.isMatrix4=!0;var xe=Pa,Wi=new tt,Sn=new xe,vu=new tt(0,0,0),yu=new tt(1,1,1),Kn=new tt,Cr=new tt,pn=new tt,yc=new xe,Mc=new yn,Cn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],d=s[2],h=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Me(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Me(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Me(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Me(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:ie("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return yc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(yc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Mc.setFromEuler(this),this.setFromQuaternion(Mc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Cn.DEFAULT_ORDER="XYZ";var Hs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Mu=0,bc=new tt,Xi=new yn,Vn=new xe,Rr=new tt,Ns=new tt,bu=new tt,Su=new yn,Sc=new tt(1,0,0),wc=new tt(0,1,0),Tc=new tt(0,0,1),Ac={type:"added"},wu={type:"removed"},qi={type:"childadded",child:null},zo={type:"childremoved",child:null},Ze=class n extends Fn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Mu++}),this.uuid=dr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new tt,e=new Cn,i=new yn,s=new tt(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new xe},normalMatrix:{value:new oe}}),this.matrix=new xe,this.matrixWorld=new xe,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Hs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Xi.setFromAxisAngle(t,e),this.quaternion.multiply(Xi),this}rotateOnWorldAxis(t,e){return Xi.setFromAxisAngle(t,e),this.quaternion.premultiply(Xi),this}rotateX(t){return this.rotateOnAxis(Sc,t)}rotateY(t){return this.rotateOnAxis(wc,t)}rotateZ(t){return this.rotateOnAxis(Tc,t)}translateOnAxis(t,e){return bc.copy(t).applyQuaternion(this.quaternion),this.position.add(bc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Sc,t)}translateY(t){return this.translateOnAxis(wc,t)}translateZ(t){return this.translateOnAxis(Tc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Rr.copy(t):Rr.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ns.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(Ns,Rr,this.up):Vn.lookAt(Rr,Ns,this.up),this.quaternion.setFromRotationMatrix(Vn),s&&(Vn.extractRotation(s.matrixWorld),Xi.setFromRotationMatrix(Vn),this.quaternion.premultiply(Xi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(se("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ac),qi.child=t,this.dispatchEvent(qi),qi.child=null):se("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(wu),zo.child=t,this.dispatchEvent(zo),zo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Vn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Vn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ac),qi.child=t,this.dispatchEvent(qi),qi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,t,bu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,Su,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),u=a(t.images),d=a(t.shapes),h=a(t.skeletons),p=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ze.DEFAULT_UP=new tt(0,1,0);Ze.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ze.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var bi=class extends Ze{constructor(){super(),this.isGroup=!0,this.type="Group"}},Tu={type:"move"},os=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new bi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new bi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new tt,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new tt),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new bi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new tt,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new tt,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,i),f=this._getHandJoint(l,y);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let u=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],h=u.position.distanceTo(d.position),p=.02,g=.005;l.inputState.pinching&&h>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&h<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Tu)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new bi;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},wh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},jn={h:0,s:0,l:0},Pr={h:0,s:0,l:0};function ko(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var re=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=gn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ye.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=ye.workingColorSpace){return this.r=t,this.g=e,this.b=i,ye.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=ye.workingColorSpace){if(t=mu(t,1),e=Me(e,0,1),i=Me(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=ko(a,r,t+1/3),this.g=ko(a,r,t),this.b=ko(a,r,t-1/3)}return ye.colorSpaceToWorking(this,s),this}setStyle(t,e=gn){function i(r){r!==void 0&&parseFloat(r)<1&&ie("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ie("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);ie("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=gn){let i=wh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):ie("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=qn(t.r),this.g=qn(t.g),this.b=qn(t.b),this}copyLinearToSRGB(t){return this.r=ns(t.r),this.g=ns(t.g),this.b=ns(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=gn){return ye.workingToColorSpace(Qe.copy(this),t),Math.round(Me(Qe.r*255,0,255))*65536+Math.round(Me(Qe.g*255,0,255))*256+Math.round(Me(Qe.b*255,0,255))}getHexString(t=gn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ye.workingColorSpace){ye.workingToColorSpace(Qe.copy(this),e);let i=Qe.r,s=Qe.g,r=Qe.b,a=Math.max(i,s,r),o=Math.min(i,s,r),c,l,u=(o+a)/2;if(o===a)c=0,l=0;else{let d=a-o;switch(l=u<=.5?d/(a+o):d/(2-a-o),a){case i:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-i)/d+2;break;case r:c=(i-s)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=ye.workingColorSpace){return ye.workingToColorSpace(Qe.copy(this),e),t.r=Qe.r,t.g=Qe.g,t.b=Qe.b,t}getStyle(t=gn){ye.workingToColorSpace(Qe.copy(this),t);let e=Qe.r,i=Qe.g,s=Qe.b;return t!==gn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(jn),this.setHSL(jn.h+t,jn.s+e,jn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(jn),t.getHSL(Pr);let i=Do(jn.h,Pr.h,e),s=Do(jn.s,Pr.s,e),r=Do(jn.l,Pr.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qe=new re;re.NAMES=wh;var ii=class extends Ze{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Cn,this.environmentIntensity=1,this.environmentRotation=new Cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},wn=new tt,Gn=new tt,Vo=new tt,Hn=new tt,Yi=new tt,Zi=new tt,Ec=new tt,Go=new tt,Ho=new tt,Wo=new tt,Xo=new Ee,qo=new Ee,Yo=new Ee,ni=class n{constructor(t=new tt,e=new tt,i=new tt){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),wn.subVectors(t,e),s.cross(wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){wn.subVectors(s,e),Gn.subVectors(i,e),Vo.subVectors(t,e);let a=wn.dot(wn),o=wn.dot(Gn),c=wn.dot(Vo),l=Gn.dot(Gn),u=Gn.dot(Vo),d=a*l-o*o;if(d===0)return r.set(0,0,0),null;let h=1/d,p=(l*c-o*u)*h,g=(a*u-o*c)*h;return r.set(1-p-g,g,p)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Hn)===null?!1:Hn.x>=0&&Hn.y>=0&&Hn.x+Hn.y<=1}static getInterpolation(t,e,i,s,r,a,o,c){return this.getBarycoord(t,e,i,s,Hn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Hn.x),c.addScaledVector(a,Hn.y),c.addScaledVector(o,Hn.z),c)}static getInterpolatedAttribute(t,e,i,s,r,a){return Xo.setScalar(0),qo.setScalar(0),Yo.setScalar(0),Xo.fromBufferAttribute(t,e),qo.fromBufferAttribute(t,i),Yo.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Xo,r.x),a.addScaledVector(qo,r.y),a.addScaledVector(Yo,r.z),a}static isFrontFacing(t,e,i,s){return wn.subVectors(i,e),Gn.subVectors(t,e),wn.cross(Gn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return wn.subVectors(this.c,this.b),Gn.subVectors(this.a,this.b),wn.cross(Gn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;Yi.subVectors(s,i),Zi.subVectors(r,i),Go.subVectors(t,i);let c=Yi.dot(Go),l=Zi.dot(Go);if(c<=0&&l<=0)return e.copy(i);Ho.subVectors(t,s);let u=Yi.dot(Ho),d=Zi.dot(Ho);if(u>=0&&d<=u)return e.copy(s);let h=c*d-u*l;if(h<=0&&c>=0&&u<=0)return a=c/(c-u),e.copy(i).addScaledVector(Yi,a);Wo.subVectors(t,r);let p=Yi.dot(Wo),g=Zi.dot(Wo);if(g>=0&&p<=g)return e.copy(r);let y=p*l-c*g;if(y<=0&&l>=0&&g<=0)return o=l/(l-g),e.copy(i).addScaledVector(Zi,o);let m=u*g-p*d;if(m<=0&&d-u>=0&&p-g>=0)return Ec.subVectors(r,s),o=(d-u)/(d-u+(p-g)),e.copy(s).addScaledVector(Ec,o);let f=1/(m+y+h);return a=y*f,o=h*f,e.copy(i).addScaledVector(Yi,a).addScaledVector(Zi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},si=class{constructor(t=new tt(1/0,1/0,1/0),e=new tt(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Tn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Tn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Tn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Tn):Tn.fromBufferAttribute(r,a),Tn.applyMatrix4(t.matrixWorld),this.expandByPoint(Tn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ir.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ir.copy(i.boundingBox)),Ir.applyMatrix4(t.matrixWorld),this.union(Ir)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Tn),Tn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ds),Lr.subVectors(this.max,Ds),Ji.subVectors(t.a,Ds),$i.subVectors(t.b,Ds),Ki.subVectors(t.c,Ds),Qn.subVectors($i,Ji),ti.subVectors(Ki,$i),xi.subVectors(Ji,Ki);let e=[0,-Qn.z,Qn.y,0,-ti.z,ti.y,0,-xi.z,xi.y,Qn.z,0,-Qn.x,ti.z,0,-ti.x,xi.z,0,-xi.x,-Qn.y,Qn.x,0,-ti.y,ti.x,0,-xi.y,xi.x,0];return!Zo(e,Ji,$i,Ki,Lr)||(e=[1,0,0,0,1,0,0,0,1],!Zo(e,Ji,$i,Ki,Lr))?!1:(Nr.crossVectors(Qn,ti),e=[Nr.x,Nr.y,Nr.z],Zo(e,Ji,$i,Ki,Lr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Tn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Tn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Wn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Wn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Wn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Wn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Wn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Wn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Wn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Wn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Wn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Wn=[new tt,new tt,new tt,new tt,new tt,new tt,new tt,new tt],Tn=new tt,Ir=new si,Ji=new tt,$i=new tt,Ki=new tt,Qn=new tt,ti=new tt,xi=new tt,Ds=new tt,Lr=new tt,Nr=new tt,vi=new tt;function Zo(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){vi.fromArray(n,r);let o=s.x*Math.abs(vi.x)+s.y*Math.abs(vi.y)+s.z*Math.abs(vi.z),c=t.dot(vi),l=e.dot(vi),u=i.dot(vi);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}var Be=new tt,Dr=new pe,Au=0,Ae=class extends Fn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Au++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=vh,this.updateRanges=[],this.gpuType=cn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Dr.fromBufferAttribute(this,e),Dr.applyMatrix3(t),this.setXY(e,Dr.x,Dr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix3(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix4(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyNormalMatrix(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.transformDirection(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Ls(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=rn(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ls(e,this.array)),e}setX(t,e){return this.normalized&&(e=rn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ls(e,this.array)),e}setY(t,e){return this.normalized&&(e=rn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ls(e,this.array)),e}setZ(t,e){return this.normalized&&(e=rn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ls(e,this.array)),e}setW(t,e){return this.normalized&&(e=rn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=rn(e,this.array),i=rn(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=rn(e,this.array),i=rn(i,this.array),s=rn(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=rn(e,this.array),i=rn(i,this.array),s=rn(s,this.array),r=rn(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var Ws=class extends Ae{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Xs=class extends Ae{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var vn=class extends Ae{constructor(t,e,i){super(new Float32Array(t),e,i)}},Eu=new si,Us=new tt,Jo=new tt,Yn=class{constructor(t=new tt,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Eu.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Us.subVectors(t,this.center);let e=Us.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Us,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Jo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Us.copy(t.center).add(Jo)),this.expandByPoint(Us.copy(t.center).sub(Jo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Cu=0,xn=new xe,$o=new Ze,ji=new tt,mn=new si,Fs=new si,Xe=new tt,ze=class n extends Fn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Cu++}),this.uuid=dr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(du(t)?Xs:Ws)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new oe().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return xn.makeRotationFromQuaternion(t),this.applyMatrix4(xn),this}rotateX(t){return xn.makeRotationX(t),this.applyMatrix4(xn),this}rotateY(t){return xn.makeRotationY(t),this.applyMatrix4(xn),this}rotateZ(t){return xn.makeRotationZ(t),this.applyMatrix4(xn),this}translate(t,e,i){return xn.makeTranslation(t,e,i),this.applyMatrix4(xn),this}scale(t,e,i){return xn.makeScale(t,e,i),this.applyMatrix4(xn),this}lookAt(t){return $o.lookAt(t),$o.updateMatrix(),this.applyMatrix4($o.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ji).negate(),this.translate(ji.x,ji.y,ji.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new vn(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ie("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new si);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){se("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new tt(-1/0,-1/0,-1/0),new tt(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];mn.setFromBufferAttribute(r),this.morphTargetsRelative?(Xe.addVectors(this.boundingBox.min,mn.min),this.boundingBox.expandByPoint(Xe),Xe.addVectors(this.boundingBox.max,mn.max),this.boundingBox.expandByPoint(Xe)):(this.boundingBox.expandByPoint(mn.min),this.boundingBox.expandByPoint(mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&se('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Yn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){se("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new tt,1/0);return}if(t){let i=this.boundingSphere.center;if(mn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Fs.setFromBufferAttribute(o),this.morphTargetsRelative?(Xe.addVectors(mn.min,Fs.min),mn.expandByPoint(Xe),Xe.addVectors(mn.max,Fs.max),mn.expandByPoint(Xe)):(mn.expandByPoint(Fs.min),mn.expandByPoint(Fs.max))}mn.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)Xe.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Xe));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)Xe.fromBufferAttribute(o,l),c&&(ji.fromBufferAttribute(t,l),Xe.add(ji)),s=Math.max(s,i.distanceToSquared(Xe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&se('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){se("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Ae(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],c=[];for(let v=0;v<i.count;v++)o[v]=new tt,c[v]=new tt;let l=new tt,u=new tt,d=new tt,h=new pe,p=new pe,g=new pe,y=new tt,m=new tt;function f(v,P,k){l.fromBufferAttribute(i,v),u.fromBufferAttribute(i,P),d.fromBufferAttribute(i,k),h.fromBufferAttribute(r,v),p.fromBufferAttribute(r,P),g.fromBufferAttribute(r,k),u.sub(l),d.sub(l),p.sub(h),g.sub(h);let G=1/(p.x*g.y-g.x*p.y);isFinite(G)&&(y.copy(u).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(G),m.copy(d).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(G),o[v].add(y),o[P].add(y),o[k].add(y),c[v].add(m),c[P].add(m),c[k].add(m))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let v=0,P=A.length;v<P;++v){let k=A[v],G=k.start,q=k.count;for(let et=G,N=G+q;et<N;et+=3)f(t.getX(et+0),t.getX(et+1),t.getX(et+2))}let x=new tt,b=new tt,E=new tt,C=new tt;function V(v){E.fromBufferAttribute(s,v),C.copy(E);let P=o[v];x.copy(P),x.sub(E.multiplyScalar(E.dot(P))).normalize(),b.crossVectors(C,P);let G=b.dot(c[v])<0?-1:1;a.setXYZW(v,x.x,x.y,x.z,G)}for(let v=0,P=A.length;v<P;++v){let k=A[v],G=k.start,q=k.count;for(let et=G,N=G+q;et<N;et+=3)V(t.getX(et+0)),V(t.getX(et+1)),V(t.getX(et+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Ae(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let h=0,p=i.count;h<p;h++)i.setXYZ(h,0,0,0);let s=new tt,r=new tt,a=new tt,o=new tt,c=new tt,l=new tt,u=new tt,d=new tt;if(t)for(let h=0,p=t.count;h<p;h+=3){let g=t.getX(h+0),y=t.getX(h+1),m=t.getX(h+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,m),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),o.fromBufferAttribute(i,g),c.fromBufferAttribute(i,y),l.fromBufferAttribute(i,m),o.add(u),c.add(u),l.add(u),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(y,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let h=0,p=e.count;h<p;h+=3)s.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Xe.fromBufferAttribute(t,e),Xe.normalize(),t.setXYZ(e,Xe.x,Xe.y,Xe.z)}toNonIndexed(){function t(o,c){let l=o.array,u=o.itemSize,d=o.normalized,h=new l.constructor(c.length*u),p=0,g=0;for(let y=0,m=c.length;y<m;y++){o.isInterleavedBufferAttribute?p=c[y]*o.data.stride+o.offset:p=c[y]*u;for(let f=0;f<u;f++)h[g++]=l[p++]}return new Ae(h,u,d)}if(this.index===null)return ie("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=t(c,i);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let u=0,d=l.length;u<d;u++){let h=l[u],p=t(h,i);c.push(p)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let c in i){let l=i[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let d=0,h=l.length;d<h;d++){let p=l[d];u.push(p.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],d=r[l];for(let h=0,p=d.length;h<p;h++)u.push(d[h].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,u=a.length;l<u;l++){let d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Ko=new tt,Ru=new tt,Pu=new oe,An=class{constructor(t=new tt(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Ko.subVectors(i,e).cross(Ru.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(Ko),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Pu.getNormalMatrix(t),s=this.coplanarPoint(Ko).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Iu=0,Zn=class extends Fn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Iu++}),this.uuid=dr(),this.name="",this.type="Material",this.blending=gs,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_l,this.blendDst=xl,this.blendEquation=Pn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new re(0,0,0),this.blendAlpha=0,this.depthFunc=is,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=fh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=jr,this.stencilZFail=jr,this.stencilZPass=jr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){ie(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ie(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new re().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new An().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new pe().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new pe().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Xn=new tt,jo=new tt,Ur=new tt,Fr=new tt,qs=class{constructor(t=new tt,e=new tt(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Xn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Xn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Xn.copy(this.origin).addScaledVector(this.direction,e),Xn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){jo.copy(t).add(e).multiplyScalar(.5),Ur.copy(e).sub(t).normalize(),Fr.copy(this.origin).sub(jo);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Ur),o=Fr.dot(this.direction),c=-Fr.dot(Ur),l=Fr.lengthSq(),u=Math.abs(1-a*a),d,h,p,g;if(u>0)if(d=a*c-o,h=a*o-c,g=r*u,d>=0)if(h>=-g)if(h<=g){let y=1/u;d*=y,h*=y,p=d*(d+a*h+2*o)+h*(a*d+h+2*c)+l}else h=r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*c)+l;else h=-r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*c)+l;else h<=-g?(d=Math.max(0,-(-a*r+o)),h=d>0?-r:Math.min(Math.max(-r,-c),r),p=-d*d+h*(h+2*c)+l):h<=g?(d=0,h=Math.min(Math.max(-r,-c),r),p=h*(h+2*c)+l):(d=Math.max(0,-(a*r+o)),h=d>0?r:Math.min(Math.max(-r,-c),r),p=-d*d+h*(h+2*c)+l);else h=a>0?-r:r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(jo).addScaledVector(Ur,h),p}intersectSphere(t,e){if(t.radius<0)return null;Xn.subVectors(t.center,this.origin);let i=Xn.dot(this.direction),s=Xn.dot(Xn)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,c,l=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return l>=0?(i=(t.min.x-h.x)*l,s=(t.max.x-h.x)*l):(i=(t.max.x-h.x)*l,s=(t.min.x-h.x)*l),u>=0?(r=(t.min.y-h.y)*u,a=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,a=(t.min.y-h.y)*u),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-h.z)*d,c=(t.max.z-h.z)*d):(o=(t.max.z-h.z)*d,c=(t.min.z-h.z)*d),i>c||o>s)||((o>i||i!==i)&&(i=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Xn)!==null}intersectTriangle(t,e,i,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,u=o.z,d=t.x-a.x,h=t.y-a.y,p=t.z-a.z,g=e.x-a.x,y=e.y-a.y,m=e.z-a.z,f=i.x-a.x,A=i.y-a.y,x=i.z-a.z,b=Math.abs(c),E=Math.abs(l),C=Math.abs(u),V,v,P,k,G,q,et,N,z,Y,U,$;if(b>=E&&b>=C?(P=c,q=d,z=g,$=f,c>=0?(V=l,v=u,k=h,G=p,et=y,N=m,Y=A,U=x):(V=u,v=l,k=p,G=h,et=m,N=y,Y=x,U=A)):E>=C?(P=l,q=h,z=y,$=A,l>=0?(V=u,v=c,k=p,G=d,et=m,N=g,Y=x,U=f):(V=c,v=u,k=d,G=p,et=g,N=m,Y=f,U=x)):(P=u,q=p,z=m,$=x,u>=0?(V=c,v=l,k=d,G=h,et=g,N=y,Y=f,U=A):(V=l,v=c,k=h,G=d,et=y,N=g,Y=A,U=f)),P===0)return null;let W=V/P,K=v/P,ot=1/P,Mt=k-W*q,St=G-K*q,ne=et-W*z,R=N-K*z,T=Y-W*$,S=U-K*$,L=T*R-S*ne,D=Mt*S-St*T,O=ne*St-R*Mt;if(s){if(L<0||D<0||O<0)return null}else if((L<0||D<0||O<0)&&(L>0||D>0||O>0))return null;let B=L+D+O;if(B===0)return null;let ht=ot*(L*q+D*z+O*$);return(B>0?ht<0:ht>0)?null:this.at(ht/B,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ys=class extends Zn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=Ia,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Cc=new xe,yi=new qs,Or=new Yn,Rc=new tt,Br=new tt,zr=new tt,kr=new tt,Qo=new tt,Vr=new tt,Pc=new tt,Gr=new tt,Ue=class extends Ze{constructor(t=new ze,e=new Ys){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Vr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=o[c],d=r[c];u!==0&&(Qo.fromBufferAttribute(d,t),a?Vr.addScaledVector(Qo,u):Vr.addScaledVector(Qo.sub(e),u))}e.add(Vr)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Or.copy(i.boundingSphere),Or.applyMatrix4(r),yi.copy(t.ray).recast(t.near),!(Or.containsPoint(yi.origin)===!1&&(yi.intersectSphere(Or,Rc)===null||yi.origin.distanceToSquared(Rc)>(t.far-t.near)**2))&&(Cc.copy(r).invert(),yi.copy(t.ray).applyMatrix4(Cc),!(i.boundingBox!==null&&yi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,yi)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,y=h.length;g<y;g++){let m=h[g],f=a[m.materialIndex],A=Math.max(m.start,p.start),x=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let b=A,E=x;b<E;b+=3){let C=o.getX(b),V=o.getX(b+1),v=o.getX(b+2);s=Hr(this,f,t,i,l,u,d,C,V,v),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),y=Math.min(o.count,p.start+p.count);for(let m=g,f=y;m<f;m+=3){let A=o.getX(m),x=o.getX(m+1),b=o.getX(m+2);s=Hr(this,a,t,i,l,u,d,A,x,b),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,y=h.length;g<y;g++){let m=h[g],f=a[m.materialIndex],A=Math.max(m.start,p.start),x=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let b=A,E=x;b<E;b+=3){let C=b,V=b+1,v=b+2;s=Hr(this,f,t,i,l,u,d,C,V,v),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),y=Math.min(c.count,p.start+p.count);for(let m=g,f=y;m<f;m+=3){let A=m,x=m+1,b=m+2;s=Hr(this,a,t,i,l,u,d,A,x,b),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Lu(n,t,e,i,s,r,a,o){let c;if(t.side===nn?c=i.intersectTriangle(a,r,s,!0,o):c=i.intersectTriangle(s,r,a,t.side===ci,o),c===null)return null;Gr.copy(o),Gr.applyMatrix4(n.matrixWorld);let l=e.ray.origin.distanceTo(Gr);return l<e.near||l>e.far?null:{distance:l,point:Gr.clone(),object:n}}function Hr(n,t,e,i,s,r,a,o,c,l){n.getVertexPosition(o,Br),n.getVertexPosition(c,zr),n.getVertexPosition(l,kr);let u=Lu(n,t,e,i,Br,zr,kr,Pc);if(u){let d=new tt;ni.getBarycoord(Pc,Br,zr,kr,d),s&&(u.uv=ni.getInterpolatedAttribute(s,o,c,l,d,new pe)),r&&(u.uv1=ni.getInterpolatedAttribute(r,o,c,l,d,new pe)),a&&(u.normal=ni.getInterpolatedAttribute(a,o,c,l,d,new tt),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:c,c:l,normal:new tt,materialIndex:0};ni.getNormal(Br,zr,kr,h.normal),u.face=h,u.barycoord=d}return u}var ls=class extends on{constructor(t=null,e=1,i=1,s,r,a,o,c,l=Le,u=Le,d,h){super(null,a,o,c,l,u,s,r,d,h),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ri=class extends Ae{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var Mi=new Yn,Nu=new pe(.5,.5),Wr=new tt,cs=class{constructor(t=new An,e=new An,i=new An,s=new An,r=new An,a=new An){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=En,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],d=r[5],h=r[6],p=r[7],g=r[8],y=r[9],m=r[10],f=r[11],A=r[12],x=r[13],b=r[14],E=r[15];if(s[0].setComponents(l-a,p-u,f-g,E-A).normalize(),s[1].setComponents(l+a,p+u,f+g,E+A).normalize(),s[2].setComponents(l+o,p+d,f+y,E+x).normalize(),s[3].setComponents(l-o,p-d,f-y,E-x).normalize(),i)s[4].setComponents(c,h,m,b).normalize(),s[5].setComponents(l-c,p-h,f-m,E-b).normalize();else if(s[4].setComponents(l-c,p-h,f-m,E-b).normalize(),e===En)s[5].setComponents(l+c,p+h,f+m,E+b).normalize();else if(e===ss)s[5].setComponents(c,h,m,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Mi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Mi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Mi)}intersectsSprite(t){Mi.center.set(0,0,0);let e=Nu.distanceTo(t.center);return Mi.radius=.7071067811865476+e,Mi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Mi)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(Wr.x=s.normal.x>0?t.max.x:t.min.x,Wr.y=s.normal.y>0?t.max.y:t.min.y,Wr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Wr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var da=class extends Zn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new re(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ic=new xe,al=new qs,Xr=new Yn,qr=new tt,hs=class extends Ze{constructor(t=new ze,e=new da){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Xr.copy(i.boundingSphere),Xr.applyMatrix4(s),Xr.radius+=r,t.ray.intersectsSphere(Xr)===!1)return;Ic.copy(s).invert(),al.copy(t.ray).applyMatrix4(Ic);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=i.index,d=i.attributes.position;if(l!==null){let h=Math.max(0,a.start),p=Math.min(l.count,a.start+a.count);for(let g=h,y=p;g<y;g++){let m=l.getX(g);qr.fromBufferAttribute(d,m),Lc(qr,m,c,s,t,e,this)}}else{let h=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let g=h,y=p;g<y;g++)qr.fromBufferAttribute(d,g),Lc(qr,g,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Lc(n,t,e,i,s,r,a){let o=al.distanceSqToPoint(n);if(o<e){let c=new tt;al.closestPointToPoint(n,c),c.applyMatrix4(i);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Zs=class extends on{constructor(t=[],e=ui,i,s,r,a,o,c,l,u){super(t,e,i,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Rn=class extends on{constructor(t,e,i=Ln,s,r,a,o=Le,c=Le,l,u=Un,d=1){if(u!==Un&&u!==di)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:d};super(h,s,r,a,o,c,u,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new as(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},pa=class extends Rn{constructor(t,e=Ln,i=ui,s,r,a=Le,o=Le,c,l=Un){let u={width:t,height:t,depth:1},d=[u,u,u,u,u,u];super(t,t,e,i,s,r,a,o,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Js=class extends on{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},us=class n extends ze{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],u=[],d=[],h=0,p=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,s,a,2),g("x","z","y",1,-1,t,i,-e,s,a,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new vn(l,3)),this.setAttribute("normal",new vn(u,3)),this.setAttribute("uv",new vn(d,2));function g(y,m,f,A,x,b,E,C,V,v,P){let k=b/V,G=E/v,q=b/2,et=E/2,N=C/2,z=V+1,Y=v+1,U=0,$=0,W=new tt;for(let K=0;K<Y;K++){let ot=K*G-et;for(let Mt=0;Mt<z;Mt++){let St=Mt*k-q;W[y]=St*A,W[m]=ot*x,W[f]=N,l.push(W.x,W.y,W.z),W[y]=0,W[m]=0,W[f]=C>0?1:-1,u.push(W.x,W.y,W.z),d.push(Mt/V),d.push(1-K/v),U+=1}}for(let K=0;K<v;K++)for(let ot=0;ot<V;ot++){let Mt=h+ot+z*K,St=h+ot+z*(K+1),ne=h+(ot+1)+z*(K+1),R=h+(ot+1)+z*K;c.push(Mt,St,R),c.push(St,ne,R),$+=6}o.addGroup(p,$,P),p+=$,h+=U}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Du(n,t,e=2){let i=t&&t.length,s=i?t[0]*e:n.length,r=Th(n,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(i&&(r=zu(n,t,r,e)),n.length>80*e){o=n[0],c=n[1];let u=o,d=c;for(let h=e;h<s;h+=e){let p=n[h],g=n[h+1];p<o&&(o=p),g<c&&(c=g),p>u&&(u=p),g>d&&(d=g)}l=Math.max(u-o,d-c),l=l!==0?32767/l:0}return $s(r,a,e,o,c,l,0),a}function Th(n,t,e,i,s){let r;if(s===$u(n,t,e,i)>0)for(let a=t;a<e;a+=i)r=Nc(a/i|0,n[a],n[a+1],r);else for(let a=e-i;a>=t;a-=i)r=Nc(a/i|0,n[a],n[a+1],r);return r&&fs(r,r.next)&&(js(r),r=r.next),r}function wi(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(fs(e,e.next)||Ne(e.prev,e,e.next)===0)){if(js(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function $s(n,t,e,i,s,r,a){if(!n)return;!a&&r&&Wu(n,i,s,r);let o=n;for(;n.prev!==n.next;){let c=n.prev,l=n.next;if(r?Fu(n,i,s,r):Uu(n)){t.push(c.i,n.i,l.i),js(n),n=l.next,o=l.next;continue}if(n=l,n===o){a?a===1?(n=Ou(wi(n),t),$s(n,t,e,i,s,r,2)):a===2&&Bu(n,t,e,i,s,r):$s(wi(n),t,e,i,s,r,1);break}}}function Uu(n){let t=n.prev,e=n,i=n.next;if(Ne(t,e,i)>=0)return!1;let s=t.x,r=e.x,a=i.x,o=t.y,c=e.y,l=i.y,u=Math.min(s,r,a),d=Math.min(o,c,l),h=Math.max(s,r,a),p=Math.max(o,c,l),g=i.next;for(;g!==t;){if(g.x>=u&&g.x<=h&&g.y>=d&&g.y<=p&&Os(s,o,r,c,a,l,g.x,g.y)&&Ne(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Fu(n,t,e,i){let s=n.prev,r=n,a=n.next;if(Ne(s,r,a)>=0)return!1;let o=s.x,c=r.x,l=a.x,u=s.y,d=r.y,h=a.y,p=Math.min(o,c,l),g=Math.min(u,d,h),y=Math.max(o,c,l),m=Math.max(u,d,h),f=ol(p,g,t,e,i),A=ol(y,m,t,e,i),x=n.prevZ,b=n.nextZ;for(;x&&x.z>=f&&b&&b.z<=A;){if(x.x>=p&&x.x<=y&&x.y>=g&&x.y<=m&&x!==s&&x!==a&&Os(o,u,c,d,l,h,x.x,x.y)&&Ne(x.prev,x,x.next)>=0||(x=x.prevZ,b.x>=p&&b.x<=y&&b.y>=g&&b.y<=m&&b!==s&&b!==a&&Os(o,u,c,d,l,h,b.x,b.y)&&Ne(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;x&&x.z>=f;){if(x.x>=p&&x.x<=y&&x.y>=g&&x.y<=m&&x!==s&&x!==a&&Os(o,u,c,d,l,h,x.x,x.y)&&Ne(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;b&&b.z<=A;){if(b.x>=p&&b.x<=y&&b.y>=g&&b.y<=m&&b!==s&&b!==a&&Os(o,u,c,d,l,h,b.x,b.y)&&Ne(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Ou(n,t){let e=n;do{let i=e.prev,s=e.next.next;!fs(i,s)&&Eh(i,e,e.next,s)&&Ks(i,s)&&Ks(s,i)&&(t.push(i.i,e.i,s.i),js(e),js(e.next),e=n=s),e=e.next}while(e!==n);return wi(e)}function Bu(n,t,e,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Yu(a,o)){let c=Ch(a,o);a=wi(a,a.next),c=wi(c,c.next),$s(a,t,e,i,s,r,0),$s(c,t,e,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function zu(n,t,e,i){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*i,c=r<a-1?t[r+1]*i:n.length,l=Th(n,o,c,i,!1);l===l.next&&(l.steiner=!0),s.push(qu(l))}s.sort(ku);for(let r=0;r<s.length;r++)e=Vu(s[r],e);return e}function ku(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function Vu(n,t){let e=Gu(n,t);if(!e)return t;let i=Ch(e,n);return wi(i,i.next),wi(e,e.next)}function Gu(n,t){let e=t,i=n.x,s=n.y,r=-1/0,a;if(fs(n,e))return e;do{if(fs(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let d=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=i&&d>r&&(r=d,a=e.x<e.next.x?e:e.next,d===i))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,c=a.x,l=a.y,u=1/0;e=a;do{if(i>=e.x&&e.x>=c&&i!==e.x&&Ah(s<l?i:r,s,c,l,s<l?r:i,s,e.x,e.y)){let d=Math.abs(s-e.y)/(i-e.x);Ks(e,n)&&(d<u||d===u&&(e.x>a.x||e.x===a.x&&Hu(a,e)))&&(a=e,u=d)}e=e.next}while(e!==o);return a}function Hu(n,t){return Ne(n.prev,n,t.prev)<0&&Ne(t.next,n,n.next)<0}function Wu(n,t,e,i){let s=n;do s.z===0&&(s.z=ol(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Xu(s)}function Xu(n){let t,e=1;do{let i=n,s;n=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let l=0;l<e&&(o++,a=a.nextZ,!!a);l++);let c=e;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,e*=2}while(t>1);return n}function ol(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function qu(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Ah(n,t,e,i,s,r,a,o){return(s-a)*(t-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(i-o)}function Os(n,t,e,i,s,r,a,o){return!(n===a&&t===o)&&Ah(n,t,e,i,s,r,a,o)}function Yu(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!Zu(n,t)&&(Ks(n,t)&&Ks(t,n)&&Ju(n,t)&&(Ne(n.prev,n,t.prev)||Ne(n,t.prev,t))||fs(n,t)&&Ne(n.prev,n,n.next)>0&&Ne(t.prev,t,t.next)>0)}function Ne(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function fs(n,t){return n.x===t.x&&n.y===t.y}function Eh(n,t,e,i){let s=Zr(Ne(n,t,e)),r=Zr(Ne(n,t,i)),a=Zr(Ne(e,i,n)),o=Zr(Ne(e,i,t));return!!(s!==r&&a!==o||s===0&&Yr(n,e,t)||r===0&&Yr(n,i,t)||a===0&&Yr(e,n,i)||o===0&&Yr(e,t,i))}function Yr(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function Zr(n){return n>0?1:n<0?-1:0}function Zu(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Eh(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function Ks(n,t){return Ne(n.prev,n,n.next)<0?Ne(n,t,n.next)>=0&&Ne(n,n.prev,t)>=0:Ne(n,t,n.prev)<0||Ne(n,n.next,t)<0}function Ju(n,t){let e=n,i=!1,s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Ch(n,t){let e=ll(n.i,n.x,n.y),i=ll(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function Nc(n,t,e,i){let s=ll(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function js(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function ll(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function $u(n,t,e,i){let s=0;for(let r=t,a=e-i;r<e;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var cl=class{static triangulate(t,e,i=2){return Du(t,e,i)}},ds=class n{static area(t){let e=t.length,i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return n.area(t)<0}static triangulateShape(t,e){let i=[],s=[],r=[];Dc(t),Uc(i,t);let a=t.length;e.forEach(Dc);for(let c=0;c<e.length;c++)s.push(a),a+=e[c].length,Uc(i,e[c]);let o=cl.triangulate(i,s);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}};function Dc(n){let t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function Uc(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}var Qs=class n extends ze{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),c=Math.floor(s),l=o+1,u=c+1,d=t/o,h=e/c,p=[],g=[],y=[],m=[];for(let f=0;f<u;f++){let A=f*h-a;for(let x=0;x<l;x++){let b=x*d-r;g.push(b,-A,0),y.push(0,0,1),m.push(x/o),m.push(1-f/c)}}for(let f=0;f<c;f++)for(let A=0;A<o;A++){let x=A+l*f,b=A+l*(f+1),E=A+1+l*(f+1),C=A+1+l*f;p.push(x,b,C),p.push(b,E,C)}this.setIndex(p),this.setAttribute("position",new vn(g,3)),this.setAttribute("normal",new vn(y,3)),this.setAttribute("uv",new vn(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};function Ii(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(Fc(s))s.isRenderTargetTexture?(ie("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(Fc(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function tn(n){let t={};for(let e=0;e<n.length;e++){let i=Ii(n[e]);for(let s in i)t[s]=i[s]}return t}function Fc(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Ku(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Ul(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ye.workingColorSpace}var Rh={clone:Ii,merge:tn},ju=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Qu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Fe=class extends Zn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ju,this.fragmentShader=Qu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ii(t.uniforms),this.uniformsGroups=Ku(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new re().setHex(s.value);break;case"v2":this.uniforms[i].value=new pe().fromArray(s.value);break;case"v3":this.uniforms[i].value=new tt().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Ee().fromArray(s.value);break;case"m3":this.uniforms[i].value=new oe().fromArray(s.value);break;case"m4":this.uniforms[i].value=new xe().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ma=class extends Fe{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var tr=class extends Zn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new re(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xo,this.normalScale=new pe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=Ia,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ti=class extends Zn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=hh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ga=class extends Zn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Qi(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function tl(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var ai=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break n}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},_a=class extends ai{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:il,endingEnd:il}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case sl:r=t,o=2*e-i;break;case rl:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(c===void 0)switch(this.getSettings_().endingEnd){case sl:a=t,c=2*i-e;break;case rl:a=1,c=i+s[1]-s[0];break;default:a=t-1,c=e}let l=(i-e)*.5,u=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-i),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,p=this._weightNext,g=(i-e)/(s-e),y=g*g,m=y*g,f=-h*m+2*h*y-h*g,A=(1+h)*m+(-1.5-2*h)*y+(-.5+h)*g+1,x=(-1-p)*m+(1.5+p)*y+.5*g,b=p*m-p*y;for(let E=0;E!==o;++E)r[E]=f*a[u+E]+A*a[l+E]+x*a[c+E]+b*a[d+E];return r}},xa=class extends ai{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=(i-e)/(s-e),d=1-u;for(let h=0;h!==o;++h)r[h]=a[l+h]*d+a[c+h]*u;return r}},va=class extends ai{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ya=class extends ai{interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=this.inTangents,d=this.outTangents;if(!u||!d){let g=(i-e)/(s-e),y=1-g;for(let m=0;m!==o;++m)r[m]=a[l+m]*y+a[c+m]*g;return r}let h=o*2,p=t-1;for(let g=0;g!==o;++g){let y=a[l+g],m=a[c+g],f=p*h+g*2,A=d[f],x=d[f+1],b=t*h+g*2,E=u[b],C=u[b+1],V=ef(i,e,A,E,s);r[g]=Ph(V,y,x,C,m)}return r}};function Ph(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function tf(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function ef(n,t,e,i,s){let r=(n-t)/(s-t);for(let a=0;a<8;a++){let o=Ph(r,t,e,i,s)-n;if(Math.abs(o)<1e-10)break;let c=tf(r,t,e,i,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var _n=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Qi(e,this.TimeBufferType),this.values=Qi(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Qi(t.times,Array),values:Qi(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),tl(t.settings)&&(i.settings={inTangents:Qi(t.settings.inTangents,Array),outTangents:Qi(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new va(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new xa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new _a(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new ya(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Bs:e=this.InterpolantFactoryMethodDiscrete;break;case la:e=this.InterpolantFactoryMethodLinear;break;case Kr:e=this.InterpolantFactoryMethodSmooth;break;case nl:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return ie("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Bs;case this.InterpolantFactoryMethodLinear:return la;case this.InterpolantFactoryMethodSmooth:return Kr;case this.InterpolantFactoryMethodBezier:return nl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;tl(this.settings)&&(Oc(this.settings.inTangents,t),Oc(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(se("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(se("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=i[o];if(typeof c=="number"&&isNaN(c)){se("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){se("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&pu(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){se("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Kr,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],u=t[o+1];if(l!==u&&(o!==1||l!==t[0]))if(s)c=!0;else{let d=o*i,h=d-i,p=d+i;for(let g=0;g!==i;++g){let y=e[d+g];if(y!==e[h+g]||y!==e[p+g]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let d=o*i,h=a*i;for(let p=0;p!==i;++p)e[h+p]=e[d+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,c=a*i,l=0;l!==i;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,tl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Oc(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}_n.prototype.ValueTypeName="";_n.prototype.TimeBufferType=Float32Array;_n.prototype.ValueBufferType=Float32Array;_n.prototype.DefaultInterpolation=la;var oi=class extends _n{constructor(t,e,i){super(t,e,i)}};oi.prototype.ValueTypeName="bool";oi.prototype.ValueBufferType=Array;oi.prototype.DefaultInterpolation=Bs;oi.prototype.InterpolantFactoryMethodLinear=void 0;oi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ma=class extends _n{constructor(t,e,i,s){super(t,e,i,s)}};Ma.prototype.ValueTypeName="color";var ba=class extends _n{constructor(t,e,i,s){super(t,e,i,s)}};ba.prototype.ValueTypeName="number";var Sa=class extends ai{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(i-e)/(s-e),l=t*o;for(let u=l+o;l!==u;l+=4)yn.slerpFlat(r,0,a,l-o,a,l,c);return r}},er=class extends _n{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new Sa(this.times,this.values,this.getValueSize(),t)}};er.prototype.ValueTypeName="quaternion";er.prototype.InterpolantFactoryMethodSmooth=void 0;var li=class extends _n{constructor(t,e,i){super(t,e,i)}};li.prototype.ValueTypeName="string";li.prototype.ValueBufferType=Array;li.prototype.DefaultInterpolation=Bs;li.prototype.InterpolantFactoryMethodLinear=void 0;li.prototype.InterpolantFactoryMethodSmooth=void 0;var wa=class extends _n{constructor(t,e,i,s){super(t,e,i,s)}};wa.prototype.ValueTypeName="vector";var Ta=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,d){return l.push(u,d),this},this.removeHandler=function(u){let d=l.indexOf(u);return d!==-1&&l.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=l.length;d<h;d+=2){let p=l[d],g=l[d+1];if(p.global&&(p.lastIndex=0),p.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ih=new Ta,Aa=class{constructor(t){this.manager=t!==void 0?t:Ih,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Aa.DEFAULT_MATERIAL_NAME="__DEFAULT";var nr=class extends Ze{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new re(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},ir=class extends nr{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ze.DEFAULT_UP),this.updateMatrix(),this.groundColor=new re(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},el=new xe,Bc=new tt,zc=new tt,Ea=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new pe(512,512),this.mapType=ln,this.map=null,this.mapPass=null,this.matrix=new xe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new cs,this._frameExtents=new pe(1,1),this._viewportCount=1,this._viewports=[new Ee(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Bc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Bc),zc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(zc),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,s){el.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(el,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===ss||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),e.multiply(el)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Jr=new tt,$r=new yn,Nn=new tt,Ai=class extends Ze{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new xe,this.projectionMatrix=new xe,this.projectionMatrixInverse=new xe,this.coordinateSystem=En,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Jr,$r,Nn),Nn.x===1&&Nn.y===1&&Nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Jr,$r,Nn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(Jr,$r,Nn),Nn.x===1&&Nn.y===1&&Nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Jr,$r,Nn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ei=new tt,kc=new pe,Vc=new pe,an=class extends Ai{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ca*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(No*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ca*2*Math.atan(Math.tan(No*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){ei.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ei.x,ei.y).multiplyScalar(-t/ei.z),ei.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ei.x,ei.y).multiplyScalar(-t/ei.z)}getViewSize(t,e){return this.getViewBounds(t,kc,Vc),e.subVectors(Vc,kc)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(No*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*i/l,s*=a.width/c,i*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Jn=class extends Ai{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},hl=class extends Ea{constructor(){super(new Jn(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ps=class extends nr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ze.DEFAULT_UP),this.updateMatrix(),this.target=new Ze,this.shadow=new hl}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Ei=class extends ze{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var ts=-90,es=1,Ca=class extends Ze{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new an(ts,es,t,e);s.layers=this.layers,this.add(s);let r=new an(ts,es,t,e);r.layers=this.layers,this.add(r);let a=new an(ts,es,t,e);a.layers=this.layers,this.add(a);let o=new an(ts,es,t,e);o.layers=this.layers,this.add(o);let c=new an(ts,es,t,e);c.layers=this.layers,this.add(c);let l=new an(ts,es,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===En)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===ss)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,u]=this.children,d=t.getRenderTarget(),h=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let y=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(i,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),i.texture.generateMipmaps=y,t.setRenderTarget(i,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(d,h,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Ra=class extends an{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Fl="\\[\\]\\.:\\/",nf=new RegExp("["+Fl+"]","g"),Ol="[^"+Fl+"]",sf="[^"+Fl.replace("\\.","")+"]",rf=/((?:WC+[\/:])*)/.source.replace("WC",Ol),af=/(WCOD+)?/.source.replace("WCOD",sf),of=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ol),lf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ol),cf=new RegExp("^"+rf+af+of+lf+"$"),hf=["material","materials","bones","map"],ul=class{constructor(t,e,i){let s=i||Re.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Re=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(nf,"")}static parseTrackName(t){let e=cf.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);hf.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=i(o.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){ie("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=e.objectIndex;switch(i){case"materials":if(!t.material){se("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){se("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){se("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){se("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){se("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){se("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(l!==void 0){if(t[l]===void 0){se("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[s];if(a===void 0){let l=e.nodeName;se("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){se("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){se("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Re.Composite=ul;Re.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Re.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Re.prototype.GetterByBindingType=[Re.prototype._getValue_direct,Re.prototype._getValue_array,Re.prototype._getValue_arrayElement,Re.prototype._getValue_toArray];Re.prototype.SetterByBindingTypeAndVersioning=[[Re.prototype._setValue_direct,Re.prototype._setValue_direct_setNeedsUpdate,Re.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_array,Re.prototype._setValue_array_setNeedsUpdate,Re.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_arrayElement,Re.prototype._setValue_arrayElement_setNeedsUpdate,Re.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_fromArray,Re.prototype._setValue_fromArray_setNeedsUpdate,Re.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var cg=new Float32Array(1);var Hl=class Hl{constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};Hl.prototype.isMatrix2=!0;var fl=Hl;function Bl(n,t,e,i){let s=uf(i);switch(e){case Il:return n*t;case Nl:return n*t/s.components*s.byteLength;case Ba:return n*t/s.components*s.byteLength;case pi:return n*t*2/s.components*s.byteLength;case za:return n*t*2/s.components*s.byteLength;case Ll:return n*t*3/s.components*s.byteLength;case un:return n*t*4/s.components*s.byteLength;case ka:return n*t*4/s.components*s.byteLength;case ar:case or:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case lr:case cr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ga:case Wa:return Math.max(n,16)*Math.max(t,8)/4;case Va:case Ha:return Math.max(n,8)*Math.max(t,8)/2;case Xa:case qa:case Za:case Ja:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Ya:case hr:case $a:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ka:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case ja:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Qa:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case to:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case eo:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case no:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case io:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case so:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case ro:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case ao:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case oo:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case lo:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case co:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case ho:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case uo:case fo:case po:return Math.ceil(n/4)*Math.ceil(t/4)*16;case mo:case go:return Math.ceil(n/4)*Math.ceil(t/4)*8;case ur:case _o:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function uf(n){switch(n){case ln:case El:return{byteLength:1,components:1};case xs:case Cl:case hn:return{byteLength:2,components:1};case Fa:case Oa:return{byteLength:2,components:4};case Ln:case Ua:case cn:return{byteLength:4,components:1};case Rl:case Pl:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?ie("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function Qh(){let n=null,t=!1,e=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function df(n){let t=new WeakMap;function e(o,c){let l=o.array,u=o.usage,d=l.byteLength,h=n.createBuffer();n.bindBuffer(c,h),n.bufferData(c,l,u),o.onUploadCallback();let p;if(l instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=n.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=n.SHORT;else if(l instanceof Uint32Array)p=n.UNSIGNED_INT;else if(l instanceof Int32Array)p=n.INT;else if(l instanceof Int8Array)p=n.BYTE;else if(l instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:h,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,c,l){let u=c.array,d=c.updateRanges;if(n.bindBuffer(l,o),d.length===0)n.bufferSubData(l,0,u);else{d.sort((p,g)=>p.start-g.start);let h=0;for(let p=1;p<d.length;p++){let g=d[h],y=d[p];y.start<=g.start+g.count+1?g.count=Math.max(g.count,y.start+y.count-g.start):(++h,d[h]=y)}d.length=h+1;for(let p=0,g=d.length;p<g;p++){let y=d[p];n.bufferSubData(l,y.start*u.BYTES_PER_ELEMENT,u,y.start,y.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(n.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var pf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,mf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,gf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_f=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,yf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Mf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,bf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Sf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,wf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Tf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Af=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ef=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Cf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Rf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Pf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,If=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Lf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Nf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Df=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Uf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ff=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Of=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Bf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,zf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,kf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Vf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Gf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Wf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Xf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,qf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Yf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Zf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Jf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,$f=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Kf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,jf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Qf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,td=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ed=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,nd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,id=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,sd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,ad=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,od=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ld=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,cd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,hd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ud=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,fd=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,dd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,pd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,md=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,gd=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,_d=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,xd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Md=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,bd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Sd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,wd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Td=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ad=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ed=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Cd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Rd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Id=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ld=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Nd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Dd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ud=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Fd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Od=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Bd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,zd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,kd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Vd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Gd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Hd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Wd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Xd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,qd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Yd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Zd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Jd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,$d=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Kd=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,jd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Qd=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,tp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ep=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,np=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ip=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,sp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,rp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ap=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,op=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,lp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,cp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,hp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,up=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,fp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,dp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,pp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,mp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_p=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Mp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,bp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Sp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,wp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Tp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ap=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ep=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Cp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Rp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ip=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Np=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Up=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Fp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Op=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,zp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Hp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Wp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,qp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Yp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,fe={alphahash_fragment:pf,alphahash_pars_fragment:mf,alphamap_fragment:gf,alphamap_pars_fragment:_f,alphatest_fragment:xf,alphatest_pars_fragment:vf,aomap_fragment:yf,aomap_pars_fragment:Mf,batching_pars_vertex:bf,batching_vertex:Sf,begin_vertex:wf,beginnormal_vertex:Tf,bsdfs:Af,iridescence_fragment:Ef,bumpmap_pars_fragment:Cf,clipping_planes_fragment:Rf,clipping_planes_pars_fragment:Pf,clipping_planes_pars_vertex:If,clipping_planes_vertex:Lf,color_fragment:Nf,color_pars_fragment:Df,color_pars_vertex:Uf,color_vertex:Ff,common:Of,cube_uv_reflection_fragment:Bf,defaultnormal_vertex:zf,displacementmap_pars_vertex:kf,displacementmap_vertex:Vf,emissivemap_fragment:Gf,emissivemap_pars_fragment:Hf,colorspace_fragment:Wf,colorspace_pars_fragment:Xf,envmap_fragment:qf,envmap_common_pars_fragment:Yf,envmap_pars_fragment:Zf,envmap_pars_vertex:Jf,envmap_physical_pars_fragment:ad,envmap_vertex:$f,fog_vertex:Kf,fog_pars_vertex:jf,fog_fragment:Qf,fog_pars_fragment:td,gradientmap_pars_fragment:ed,lightmap_pars_fragment:nd,lights_lambert_fragment:id,lights_lambert_pars_fragment:sd,lights_pars_begin:rd,lights_toon_fragment:od,lights_toon_pars_fragment:ld,lights_phong_fragment:cd,lights_phong_pars_fragment:hd,lights_physical_fragment:ud,lights_physical_pars_fragment:fd,lights_fragment_begin:dd,lights_fragment_maps:pd,lights_fragment_end:md,lightprobes_pars_fragment:gd,logdepthbuf_fragment:_d,logdepthbuf_pars_fragment:xd,logdepthbuf_pars_vertex:vd,logdepthbuf_vertex:yd,map_fragment:Md,map_pars_fragment:bd,map_particle_fragment:Sd,map_particle_pars_fragment:wd,metalnessmap_fragment:Td,metalnessmap_pars_fragment:Ad,morphinstance_vertex:Ed,morphcolor_vertex:Cd,morphnormal_vertex:Rd,morphtarget_pars_vertex:Pd,morphtarget_vertex:Id,normal_fragment_begin:Ld,normal_fragment_maps:Nd,normal_pars_fragment:Dd,normal_pars_vertex:Ud,normal_vertex:Fd,normalmap_pars_fragment:Od,clearcoat_normal_fragment_begin:Bd,clearcoat_normal_fragment_maps:zd,clearcoat_pars_fragment:kd,iridescence_pars_fragment:Vd,opaque_fragment:Gd,packing:Hd,premultiplied_alpha_fragment:Wd,project_vertex:Xd,dithering_fragment:qd,dithering_pars_fragment:Yd,roughnessmap_fragment:Zd,roughnessmap_pars_fragment:Jd,shadowmap_pars_fragment:$d,shadowmap_pars_vertex:Kd,shadowmap_vertex:jd,shadowmask_pars_fragment:Qd,skinbase_vertex:tp,skinning_pars_vertex:ep,skinning_vertex:np,skinnormal_vertex:ip,specularmap_fragment:sp,specularmap_pars_fragment:rp,tonemapping_fragment:ap,tonemapping_pars_fragment:op,transmission_fragment:lp,transmission_pars_fragment:cp,uv_pars_fragment:hp,uv_pars_vertex:up,uv_vertex:fp,worldpos_vertex:dp,background_vert:pp,background_frag:mp,backgroundCube_vert:gp,backgroundCube_frag:_p,cube_vert:xp,cube_frag:vp,depth_vert:yp,depth_frag:Mp,distance_vert:bp,distance_frag:Sp,equirect_vert:wp,equirect_frag:Tp,linedashed_vert:Ap,linedashed_frag:Ep,meshbasic_vert:Cp,meshbasic_frag:Rp,meshlambert_vert:Pp,meshlambert_frag:Ip,meshmatcap_vert:Lp,meshmatcap_frag:Np,meshnormal_vert:Dp,meshnormal_frag:Up,meshphong_vert:Fp,meshphong_frag:Op,meshphysical_vert:Bp,meshphysical_frag:zp,meshtoon_vert:kp,meshtoon_frag:Vp,points_vert:Gp,points_frag:Hp,shadow_vert:Wp,shadow_frag:Xp,sprite_vert:qp,sprite_frag:Yp},Vt={common:{diffuse:{value:new re(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new oe},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new oe}},envmap:{envMap:{value:null},envMapRotation:{value:new oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new oe},normalScale:{value:new pe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new re(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new tt},probesMax:{value:new tt},probesResolution:{value:new tt}},points:{diffuse:{value:new re(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0},uvTransform:{value:new oe}},sprite:{diffuse:{value:new re(16777215)},opacity:{value:1},center:{value:new pe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new oe},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0}}},zn={basic:{uniforms:tn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.fog]),vertexShader:fe.meshbasic_vert,fragmentShader:fe.meshbasic_frag},lambert:{uniforms:tn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new re(0)},envMapIntensity:{value:1}}]),vertexShader:fe.meshlambert_vert,fragmentShader:fe.meshlambert_frag},phong:{uniforms:tn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new re(0)},specular:{value:new re(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:fe.meshphong_vert,fragmentShader:fe.meshphong_frag},standard:{uniforms:tn([Vt.common,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.roughnessmap,Vt.metalnessmap,Vt.fog,Vt.lights,{emissive:{value:new re(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag},toon:{uniforms:tn([Vt.common,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.gradientmap,Vt.fog,Vt.lights,{emissive:{value:new re(0)}}]),vertexShader:fe.meshtoon_vert,fragmentShader:fe.meshtoon_frag},matcap:{uniforms:tn([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,{matcap:{value:null}}]),vertexShader:fe.meshmatcap_vert,fragmentShader:fe.meshmatcap_frag},points:{uniforms:tn([Vt.points,Vt.fog]),vertexShader:fe.points_vert,fragmentShader:fe.points_frag},dashed:{uniforms:tn([Vt.common,Vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fe.linedashed_vert,fragmentShader:fe.linedashed_frag},depth:{uniforms:tn([Vt.common,Vt.displacementmap]),vertexShader:fe.depth_vert,fragmentShader:fe.depth_frag},normal:{uniforms:tn([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,{opacity:{value:1}}]),vertexShader:fe.meshnormal_vert,fragmentShader:fe.meshnormal_frag},sprite:{uniforms:tn([Vt.sprite,Vt.fog]),vertexShader:fe.sprite_vert,fragmentShader:fe.sprite_frag},background:{uniforms:{uvTransform:{value:new oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fe.background_vert,fragmentShader:fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new oe}},vertexShader:fe.backgroundCube_vert,fragmentShader:fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fe.cube_vert,fragmentShader:fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fe.equirect_vert,fragmentShader:fe.equirect_frag},distance:{uniforms:tn([Vt.common,Vt.displacementmap,{referencePosition:{value:new tt},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fe.distance_vert,fragmentShader:fe.distance_frag},shadow:{uniforms:tn([Vt.lights,Vt.fog,{color:{value:new re(0)},opacity:{value:1}}]),vertexShader:fe.shadow_vert,fragmentShader:fe.shadow_frag}};zn.physical={uniforms:tn([zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new oe},clearcoatNormalScale:{value:new pe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new oe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new oe},sheen:{value:0},sheenColor:{value:new re(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new oe},transmissionSamplerSize:{value:new pe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new oe},attenuationDistance:{value:0},attenuationColor:{value:new re(0)},specularColor:{value:new re(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new oe},anisotropyVector:{value:new pe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new oe}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag};var Mo={r:0,b:0,g:0},Zp=new xe,tu=new oe;tu.set(-1,0,0,0,1,0,0,0,1);function Jp(n,t,e,i,s,r){let a=new re(0),o=s===!0?0:1,c,l,u=null,d=0,h=null;function p(A){let x=A.isScene===!0?A.background:null;if(x&&x.isTexture){let b=A.backgroundBlurriness>0;x=t.get(x,b)}return x}function g(A){let x=!1,b=p(A);b===null?m(a,o):b&&b.isColor&&(m(b,1),x=!0);let E=n.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||x)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(A,x){let b=p(x);b&&(b.isCubeTexture||b.mapping===sr)?(l===void 0&&(l=new Ue(new us(1,1,1),new Fe({name:"BackgroundCubeMaterial",uniforms:Ii(zn.backgroundCube.uniforms),vertexShader:zn.backgroundCube.vertexShader,fragmentShader:zn.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(E,C,V){this.matrixWorld.copyPosition(V.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=b,l.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Zp.makeRotationFromEuler(x.backgroundRotation)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(tu),l.material.toneMapped=ye.getTransfer(b.colorSpace)!==we,(u!==b||d!==b.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,u=b,d=b.version,h=n.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new Ue(new Qs(2,2),new Fe({name:"BackgroundMaterial",uniforms:Ii(zn.background.uniforms),vertexShader:zn.background.vertexShader,fragmentShader:zn.background.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=ye.getTransfer(b.colorSpace)!==we,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||d!==b.version||h!==n.toneMapping)&&(c.material.needsUpdate=!0,u=b,d=b.version,h=n.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null))}function m(A,x){A.getRGB(Mo,Ul(n)),e.buffers.color.setClear(Mo.r,Mo.g,Mo.b,x,r)}function f(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(A,x=1){a.set(A),o=x,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,m(a,o)},render:g,addToRenderList:y,dispose:f}}function $p(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null),r=s,a=!1;function o(G,q,et,N,z){let Y=!1,U=d(G,N,et,q);r!==U&&(r=U,l(r.object)),Y=p(G,N,et,z),Y&&g(G,N,et,z),z!==null&&t.update(z,n.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,b(G,q,et,N),z!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function c(){return n.createVertexArray()}function l(G){return n.bindVertexArray(G)}function u(G){return n.deleteVertexArray(G)}function d(G,q,et,N){let z=N.wireframe===!0,Y=i[q.id];Y===void 0&&(Y={},i[q.id]=Y);let U=G.isInstancedMesh===!0?G.id:0,$=Y[U];$===void 0&&($={},Y[U]=$);let W=$[et.id];W===void 0&&(W={},$[et.id]=W);let K=W[z];return K===void 0&&(K=h(c()),W[z]=K),K}function h(G){let q=[],et=[],N=[];for(let z=0;z<e;z++)q[z]=0,et[z]=0,N[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:q,enabledAttributes:et,attributeDivisors:N,object:G,attributes:{},index:null}}function p(G,q,et,N){let z=r.attributes,Y=q.attributes,U=0,$=et.getAttributes();for(let W in $)if($[W].location>=0){let ot=z[W],Mt=Y[W];if(Mt===void 0&&(W==="instanceMatrix"&&G.instanceMatrix&&(Mt=G.instanceMatrix),W==="instanceColor"&&G.instanceColor&&(Mt=G.instanceColor)),ot===void 0||ot.attribute!==Mt||Mt&&ot.data!==Mt.data)return!0;U++}return r.attributesNum!==U||r.index!==N}function g(G,q,et,N){let z={},Y=q.attributes,U=0,$=et.getAttributes();for(let W in $)if($[W].location>=0){let ot=Y[W];ot===void 0&&(W==="instanceMatrix"&&G.instanceMatrix&&(ot=G.instanceMatrix),W==="instanceColor"&&G.instanceColor&&(ot=G.instanceColor));let Mt={};Mt.attribute=ot,ot&&ot.data&&(Mt.data=ot.data),z[W]=Mt,U++}r.attributes=z,r.attributesNum=U,r.index=N}function y(){let G=r.newAttributes;for(let q=0,et=G.length;q<et;q++)G[q]=0}function m(G){f(G,0)}function f(G,q){let et=r.newAttributes,N=r.enabledAttributes,z=r.attributeDivisors;et[G]=1,N[G]===0&&(n.enableVertexAttribArray(G),N[G]=1),z[G]!==q&&(n.vertexAttribDivisor(G,q),z[G]=q)}function A(){let G=r.newAttributes,q=r.enabledAttributes;for(let et=0,N=q.length;et<N;et++)q[et]!==G[et]&&(n.disableVertexAttribArray(et),q[et]=0)}function x(G,q,et,N,z,Y,U){U===!0?n.vertexAttribIPointer(G,q,et,z,Y):n.vertexAttribPointer(G,q,et,N,z,Y)}function b(G,q,et,N){y();let z=N.attributes,Y=et.getAttributes(),U=q.defaultAttributeValues;for(let $ in Y){let W=Y[$];if(W.location>=0){let K=z[$];if(K===void 0&&($==="instanceMatrix"&&G.instanceMatrix&&(K=G.instanceMatrix),$==="instanceColor"&&G.instanceColor&&(K=G.instanceColor)),K!==void 0){let ot=K.normalized,Mt=K.itemSize,St=t.get(K);if(St===void 0)continue;let ne=St.buffer,R=St.type,T=St.bytesPerElement,S=R===n.INT||R===n.UNSIGNED_INT||K.gpuType===Ua;if(K.isInterleavedBufferAttribute){let L=K.data,D=L.stride,O=K.offset;if(L.isInstancedInterleavedBuffer){for(let B=0;B<W.locationSize;B++)f(W.location+B,L.meshPerAttribute);G.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=L.meshPerAttribute*L.count)}else for(let B=0;B<W.locationSize;B++)m(W.location+B);n.bindBuffer(n.ARRAY_BUFFER,ne);for(let B=0;B<W.locationSize;B++)x(W.location+B,Mt/W.locationSize,R,ot,D*T,(O+Mt/W.locationSize*B)*T,S)}else{if(K.isInstancedBufferAttribute){for(let L=0;L<W.locationSize;L++)f(W.location+L,K.meshPerAttribute);G.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let L=0;L<W.locationSize;L++)m(W.location+L);n.bindBuffer(n.ARRAY_BUFFER,ne);for(let L=0;L<W.locationSize;L++)x(W.location+L,Mt/W.locationSize,R,ot,Mt*T,Mt/W.locationSize*L*T,S)}}else if(U!==void 0){let ot=U[$];if(ot!==void 0)switch(ot.length){case 2:n.vertexAttrib2fv(W.location,ot);break;case 3:n.vertexAttrib3fv(W.location,ot);break;case 4:n.vertexAttrib4fv(W.location,ot);break;default:n.vertexAttrib1fv(W.location,ot)}}}}A()}function E(){P();for(let G in i){let q=i[G];for(let et in q){let N=q[et];for(let z in N){let Y=N[z];for(let U in Y)u(Y[U].object),delete Y[U];delete N[z]}}delete i[G]}}function C(G){if(i[G.id]===void 0)return;let q=i[G.id];for(let et in q){let N=q[et];for(let z in N){let Y=N[z];for(let U in Y)u(Y[U].object),delete Y[U];delete N[z]}}delete i[G.id]}function V(G){for(let q in i){let et=i[q];for(let N in et){let z=et[N];if(z[G.id]===void 0)continue;let Y=z[G.id];for(let U in Y)u(Y[U].object),delete Y[U];delete z[G.id]}}}function v(G){for(let q in i){let et=i[q],N=G.isInstancedMesh===!0?G.id:0,z=et[N];if(z!==void 0){for(let Y in z){let U=z[Y];for(let $ in U)u(U[$].object),delete U[$];delete z[Y]}delete et[N],Object.keys(et).length===0&&delete i[q]}}}function P(){k(),a=!0,r!==s&&(r=s,l(r.object))}function k(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:k,dispose:E,releaseStatesOfGeometry:C,releaseStatesOfObject:v,releaseStatesOfProgram:V,initAttributes:y,enableAttribute:m,disableUnusedAttributes:A}}function Kp(n,t,e){let i;function s(c){i=c}function r(c,l){n.drawArrays(i,c,l),e.update(l,i,1)}function a(c,l,u){u!==0&&(n.drawArraysInstanced(i,c,l,u),e.update(l,i,u))}function o(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,u);let h=0;for(let p=0;p<u;p++)h+=l[p];e.update(h,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function jp(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let V=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(V.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(V){return!(V!==un&&i.convert(V)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(V){let v=V===hn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(V!==ln&&V!==cn&&!v&&i.convert(V)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function c(V){if(V==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";V="mediump"}return V==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(ie("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let d=e.logarithmicDepthBuffer===!0,h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&h===!1&&ie("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),A=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),x=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),E=n.getParameter(n.MAX_SAMPLES),C=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:p,maxVertexTextures:g,maxTextureSize:y,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:A,maxVaryings:x,maxFragmentUniforms:b,maxSamples:E,samples:C}}function Qp(n){let t=this,e=null,i=0,s=!1,r=!1,a=new An,o=new oe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let p=d.length!==0||h||i!==0||s;return s=h,i=d.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){e=u(d,h,0)},this.setState=function(d,h,p){let g=d.clippingPlanes,y=d.clipIntersection,m=d.clipShadows,f=n.get(d);if(!s||g===null||g.length===0||r&&!m)r?u(null):l();else{let A=r?0:i,x=A*4,b=f.clippingState||null;c.value=b,b=u(g,h,x,p);for(let E=0;E!==x;++E)b[E]=e[E];f.clippingState=b,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=A}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(d,h,p,g){let y=d!==null?d.length:0,m=null;if(y!==0){if(m=c.value,g!==!0||m===null){let f=p+y*4,A=h.matrixWorldInverse;o.getNormalMatrix(A),(m===null||m.length<f)&&(m=new Float32Array(f));for(let x=0,b=p;x!==y;++x,b+=4)a.copy(d[x]).applyMatrix4(A,o),a.normal.toArray(m,b),m[b+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}var Ms=4,tm=6,em=20,nm=256,pr=new Jn,Lh=new re,Wl=null,Xl=0,ql=0,Yl=!1,im=new tt,Li=new tt,So=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=im}=r;Wl=this._renderer.getRenderTarget(),Xl=this._renderer.getActiveCubeFace(),ql=this._renderer.getActiveMipmapLevel(),Yl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,i,s,c,o),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Uh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Dh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Wl,Xl,ql),this._renderer.xr.enabled=Yl,t.scissorTest=!1,ys(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ui||t.mapping===Ri?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Wl=this._renderer.getRenderTarget(),Xl=this._renderer.getActiveCubeFace(),ql=this._renderer.getActiveMipmapLevel(),Yl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Ye,minFilter:Ye,generateMipmaps:!1,type:hn,format:un,colorSpace:zs,depthBuffer:!1},s=Nh(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Nh(t,e,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=sm(r)),this._blurMaterial=am(r,t,e),this._ggxMaterial=rm(r,t,e)}return s}_compileMaterial(t){let e=new Ue(new ze,t);this._renderer.compile(e,pr)}_sceneToCubeUV(t,e,i,s,r){let c=new an(90,1,e,i),l=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,p=d.toneMapping;d.getClearColor(Lh),d.toneMapping=In,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(s),d.clearDepth(),d.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Ue(new us,new Ys({name:"PMREM.Background",side:nn,depthWrite:!1,depthTest:!1})));let y=this._backgroundBox,m=y.material,f=!1,A=t.background;A?A.isColor&&(m.color.copy(A),t.background=null,f=!0):(m.color.copy(Lh),f=!0);for(let x=0;x<6;x++){let b=x%3;b===0?(c.up.set(0,l[x],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+u[x],r.y,r.z)):b===1?(c.up.set(0,0,l[x]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+u[x],r.z)):(c.up.set(0,l[x],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+u[x]));let E=this._cubeSize;ys(s,b*E,x>2?E:0,E,E),d.setRenderTarget(s),f&&d.render(y,c),d.render(t,c)}d.toneMapping=p,d.autoClear=h,t.background=A}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===ui||t.mapping===Ri;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Uh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Dh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=t;let c=this._cubeSize;ys(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(a,pr)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=i}_applyGGXFilter(t,e,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let c=a.uniforms,l=i/(this._lodMeshes.length-1),u=e/(this._lodMeshes.length-1),d=Math.sqrt(l*l-u*u),h=l*1.25,p=d*h,{_lodMax:g}=this,y=this._sizeLods[i],m=3*y*(i>g-Ms?i-g+Ms:0),f=4*(this._cubeSize-y);c.envMap.value=t.texture,c.roughness.value=p,c.mipInt.value=g-e,ys(r,m,f,3*y,2*y),s.setRenderTarget(r),s.render(o,pr),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=g-i,ys(t,m,f,3*y,2*y),s.setRenderTarget(t),s.render(o,pr)}_blur(t,e,i,s){let r=this._pingPongRenderTarget,a=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(t,r,e,i,a),this._blurPass(r,t,i,i,a)}_blurPass(t,e,i,s,r){let a=this._renderer,o=this._blurMaterial,c=this._lodMeshes[s];c.material=o;let l=o.uniforms;l.envMap.value=t.texture,l.sigma.value=r,l.mipInt.value=this._lodMax-i;let u=this._sizeLods[s],d=3*u*(s>this._lodMax-Ms?s-this._lodMax+Ms:0),h=4*(this._cubeSize-u);ys(e,d,h,3*u,2*u),a.setRenderTarget(e),a.render(c,pr)}};function sm(n){let t=[],e=[],i=n,s=n-Ms+1+tm;for(let r=0;r<s;r++){let a=Math.pow(2,i);t.push(a);let o=1/(a-2),c=-o,l=1+o,u=[c,c,l,c,l,l,c,c,l,l,c,l],d=6,h=6,p=3,g=new Float32Array(p*h*d),y=new Float32Array(p*h*d);for(let f=0;f<d;f++){let A=f%3*2/3-1,x=f>2?0:-1,b=[A,x,0,A+2/3,x,0,A+2/3,x+1,0,A,x,0,A+2/3,x+1,0,A,x+1,0];g.set(b,p*h*f);for(let E=0;E<h;E++){let C=u[E*2]*2-1,V=u[E*2+1]*2-1;f===0?Li.set(1,V,C):f===1?Li.set(-C,1,-V):f===2?Li.set(-C,V,1):f===3?Li.set(-1,V,-C):f===4?Li.set(-C,-1,V):Li.set(C,V,-1),Li.toArray(y,(f*h+E)*p)}}let m=new ze;m.setAttribute("position",new Ae(g,p)),m.setAttribute("outputDirection",new Ae(y,p)),e.push(new Ue(m,null)),i>Ms&&i--}return{lodMeshes:e,sizeLods:t}}function Nh(n,t,e){let i=new qe(n,t,e);return i.texture.mapping=sr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ys(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function rm(n,t,e){return new Fe({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:nm,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Ao(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function am(n,t,e){return new Fe({name:"SphericalGaussianBlur",defines:{SAMPLES:em,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Ao(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function Dh(){return new Fe({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ao(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function Uh(){return new Fe({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ao(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function Ao(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var wo=class extends qe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Zs(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new us(5,5,5),r=new Fe({name:"CubemapFromEquirect",uniforms:Ii(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:nn,blending:On});r.uniforms.tEquirect.value=e;let a=new Ue(s,r),o=e.minFilter;return e.minFilter===fi&&(e.minFilter=Ye),new Ca(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}};function om(n){let t=new WeakMap,e=new WeakMap,i=null;function s(h,p=!1){return h==null?null:p?a(h):r(h)}function r(h){if(h&&h.isTexture){let p=h.mapping;if(p===La||p===Na)if(t.has(h)){let g=t.get(h).texture;return o(g,h.mapping)}else{let g=h.image;if(g&&g.height>0){let y=new wo(g.height);return y.fromEquirectangularTexture(n,h),t.set(h,y),h.addEventListener("dispose",l),o(y.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture){let p=h.mapping,g=p===La||p===Na,y=p===ui||p===Ri;if(g||y){let m=e.get(h),f=m!==void 0?m.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==f)return i===null&&(i=new So(n)),m=g?i.fromEquirectangular(h,m):i.fromCubemap(h,m),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),m.texture;if(m!==void 0)return m.texture;{let A=h.image;return g&&A&&A.height>0||y&&A&&c(A)?(i===null&&(i=new So(n)),m=g?i.fromEquirectangular(h):i.fromCubemap(h),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),h.addEventListener("dispose",u),m.texture):null}}}return h}function o(h,p){return p===La?h.mapping=ui:p===Na&&(h.mapping=Ri),h}function c(h){let p=0,g=6;for(let y=0;y<g;y++)h[y]!==void 0&&p++;return p===g}function l(h){let p=h.target;p.removeEventListener("dispose",l);let g=t.get(p);g!==void 0&&(t.delete(p),g.dispose())}function u(h){let p=h.target;p.removeEventListener("dispose",u);let g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function d(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function lm(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&Si("WebGLRenderer: "+i+" extension not supported."),s}}}function cm(n,t,e,i){let s={},r=new WeakMap;function a(d){let h=d.target;h.index!==null&&t.remove(h.index);for(let g in h.attributes)t.remove(h.attributes[g]);h.removeEventListener("dispose",a),delete s[h.id];let p=r.get(h);p&&(t.remove(p),r.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function o(d,h){return s[h.id]===!0||(h.addEventListener("dispose",a),s[h.id]=!0,e.memory.geometries++),h}function c(d){let h=d.attributes;for(let p in h)t.update(h[p],n.ARRAY_BUFFER)}function l(d){let h=[],p=d.index,g=d.attributes.position,y=0;if(g===void 0)return;if(p!==null){let A=p.array;y=p.version;for(let x=0,b=A.length;x<b;x+=3){let E=A[x+0],C=A[x+1],V=A[x+2];h.push(E,C,C,V,V,E)}}else{let A=g.array;y=g.version;for(let x=0,b=A.length/3-1;x<b;x+=3){let E=x+0,C=x+1,V=x+2;h.push(E,C,C,V,V,E)}}let m=new(g.count>=65535?Xs:Ws)(h,1);m.version=y;let f=r.get(d);f&&t.remove(f),r.set(d,m)}function u(d){let h=r.get(d);if(h){let p=d.index;p!==null&&h.version<p.version&&l(d)}else l(d);return r.get(d)}return{get:o,update:c,getWireframeAttribute:u}}function hm(n,t,e){let i;function s(d){i=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,h){n.drawElements(i,h,r,d*a),e.update(h,i,1)}function l(d,h,p){p!==0&&(n.drawElementsInstanced(i,h,r,d*a,p),e.update(h,i,p))}function u(d,h,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,r,d,0,p);let y=0;for(let m=0;m<p;m++)y+=h[m];e.update(y,i,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function um(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:se("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function fm(n,t,e){let i=new WeakMap,s=new Ee;function r(a,o,c){let l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0,h=i.get(o);if(h===void 0||h.count!==d){let P=function(){V.dispose(),i.delete(o),o.removeEventListener("dispose",P)};h!==void 0&&h.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],A=o.morphAttributes.color||[],x=0;p===!0&&(x=1),g===!0&&(x=2),y===!0&&(x=3);let b=o.attributes.position.count*x,E=1;b>t.maxTextureSize&&(E=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let C=new Float32Array(b*E*4*d),V=new Gs(C,b,E,d);V.type=cn,V.needsUpdate=!0;let v=x*4;for(let k=0;k<d;k++){let G=m[k],q=f[k],et=A[k],N=b*E*4*k;for(let z=0;z<G.count;z++){let Y=z*v;p===!0&&(s.fromBufferAttribute(G,z),C[N+Y+0]=s.x,C[N+Y+1]=s.y,C[N+Y+2]=s.z,C[N+Y+3]=0),g===!0&&(s.fromBufferAttribute(q,z),C[N+Y+4]=s.x,C[N+Y+5]=s.y,C[N+Y+6]=s.z,C[N+Y+7]=0),y===!0&&(s.fromBufferAttribute(et,z),C[N+Y+8]=s.x,C[N+Y+9]=s.y,C[N+Y+10]=s.z,C[N+Y+11]=et.itemSize===4?s.w:1)}}h={count:d,texture:V,size:new pe(b,E)},i.set(o,h),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let p=0;for(let y=0;y<l.length;y++)p+=l[y];let g=o.morphTargetsRelative?1:1-p;c.getUniforms().setValue(n,"morphTargetBaseInfluence",g),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",h.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function dm(n,t,e,i,s){let r=new WeakMap;function a(l){let u=s.render.frame,d=l.geometry,h=t.get(l,d);if(r.get(h)!==u&&(t.update(h),r.set(h,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let p=l.skeleton;r.get(p)!==u&&(p.update(),r.set(p,u))}return h}function o(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),i.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:a,dispose:o}}var pm={[vl]:"LINEAR_TONE_MAPPING",[yl]:"REINHARD_TONE_MAPPING",[Ml]:"CINEON_TONE_MAPPING",[bl]:"ACES_FILMIC_TONE_MAPPING",[wl]:"AGX_TONE_MAPPING",[Tl]:"NEUTRAL_TONE_MAPPING",[Sl]:"CUSTOM_TONE_MAPPING"};function mm(n,t,e,i,s,r){let a=new qe(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=new ze;l.setAttribute("position",new vn([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new vn([0,2,0,0,2,0],2));let u=new ma({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Ue(l,u),h=new Jn(-1,1,1,-1,0,1),p=null,g=null,y=!1,m,f=null,A=[],x=!1;this.setSize=function(b,E){a.setSize(b,E),o!==null&&o.setSize(b,E),c!==null&&c.setSize(b,E);for(let C=0;C<A.length;C++){let V=A[C];V.setSize&&V.setSize(b,E)}},this.setEffects=function(b){A=b,x=A.length>0&&A[0].isRenderPass===!0;let E=a.width,C=a.height;A.length>0&&o===null&&(o=new qe(E,C,{type:hn,depthBuffer:!1,stencilBuffer:!1}),c=new qe(E,C,{type:hn,depthBuffer:!1,stencilBuffer:!1}));for(let V=0;V<A.length;V++){let v=A[V];v.setSize&&v.setSize(E,C)}},this.begin=function(b,E){if(y||b.toneMapping===In&&A.length===0)return!1;if(f=E,E!==null){let C=E.width,V=E.height;(a.width!==C||a.height!==V)&&this.setSize(C,V)}return x===!1&&b.setRenderTarget(a),m=b.toneMapping,b.toneMapping=In,!0},this.hasRenderPass=function(){return x},this.end=function(b,E){b.toneMapping=m,y=!0;let C=a,V=o;for(let v=0;v<A.length;v++){let P=A[v];P.enabled!==!1&&(P.render(b,V,C,E),P.needsSwap!==!1&&(C=V,V=V===o?c:o))}if(p!==b.outputColorSpace||g!==b.toneMapping){p=b.outputColorSpace,g=b.toneMapping,u.defines={},ye.getTransfer(p)===we&&(u.defines.SRGB_TRANSFER="");let v=pm[g];v&&(u.defines[v]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=C.texture,b.setRenderTarget(f),b.render(d,h),f=null,y=!1},this.isCompositing=function(){return y},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var eu=new on,$l=new Rn(1,1),nu=new Gs,iu=new fa,su=new Zs,Fh=[],Oh=[],Bh=new Float32Array(16),zh=new Float32Array(9),kh=new Float32Array(4);function Ss(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=Fh[s];if(r===void 0&&(r=new Float32Array(s),Fh[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function Ve(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ge(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Eo(n,t){let e=Oh[t];e===void 0&&(e=new Int32Array(t),Oh[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function gm(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function _m(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;n.uniform2fv(this.addr,t),Ge(e,t)}}function xm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ve(e,t))return;n.uniform3fv(this.addr,t),Ge(e,t)}}function vm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;n.uniform4fv(this.addr,t),Ge(e,t)}}function ym(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ve(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ge(e,t)}else{if(Ve(e,i))return;kh.set(i),n.uniformMatrix2fv(this.addr,!1,kh),Ge(e,i)}}function Mm(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ve(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ge(e,t)}else{if(Ve(e,i))return;zh.set(i),n.uniformMatrix3fv(this.addr,!1,zh),Ge(e,i)}}function bm(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ve(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ge(e,t)}else{if(Ve(e,i))return;Bh.set(i),n.uniformMatrix4fv(this.addr,!1,Bh),Ge(e,i)}}function Sm(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function wm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;n.uniform2iv(this.addr,t),Ge(e,t)}}function Tm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;n.uniform3iv(this.addr,t),Ge(e,t)}}function Am(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;n.uniform4iv(this.addr,t),Ge(e,t)}}function Em(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function Cm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;n.uniform2uiv(this.addr,t),Ge(e,t)}}function Rm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;n.uniform3uiv(this.addr,t),Ge(e,t)}}function Pm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;n.uniform4uiv(this.addr,t),Ge(e,t)}}function Im(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?($l.compareFunction=e.isReversedDepthBuffer()?yo:vo,r=$l):r=eu,e.setTexture2D(t||r,s)}function Lm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||iu,s)}function Nm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||su,s)}function Dm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||nu,s)}function Um(n){switch(n){case 5126:return gm;case 35664:return _m;case 35665:return xm;case 35666:return vm;case 35674:return ym;case 35675:return Mm;case 35676:return bm;case 5124:case 35670:return Sm;case 35667:case 35671:return wm;case 35668:case 35672:return Tm;case 35669:case 35673:return Am;case 5125:return Em;case 36294:return Cm;case 36295:return Rm;case 36296:return Pm;case 35678:case 36198:case 36298:case 36306:case 35682:return Im;case 35679:case 36299:case 36307:return Lm;case 35680:case 36300:case 36308:case 36293:return Nm;case 36289:case 36303:case 36311:case 36292:return Dm}}function Fm(n,t){n.uniform1fv(this.addr,t)}function Om(n,t){let e=Ss(t,this.size,2);n.uniform2fv(this.addr,e)}function Bm(n,t){let e=Ss(t,this.size,3);n.uniform3fv(this.addr,e)}function zm(n,t){let e=Ss(t,this.size,4);n.uniform4fv(this.addr,e)}function km(n,t){let e=Ss(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Vm(n,t){let e=Ss(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Gm(n,t){let e=Ss(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Hm(n,t){n.uniform1iv(this.addr,t)}function Wm(n,t){n.uniform2iv(this.addr,t)}function Xm(n,t){n.uniform3iv(this.addr,t)}function qm(n,t){n.uniform4iv(this.addr,t)}function Ym(n,t){n.uniform1uiv(this.addr,t)}function Zm(n,t){n.uniform2uiv(this.addr,t)}function Jm(n,t){n.uniform3uiv(this.addr,t)}function $m(n,t){n.uniform4uiv(this.addr,t)}function Km(n,t,e){let i=this.cache,s=t.length,r=Eo(e,s);Ve(i,r)||(n.uniform1iv(this.addr,r),Ge(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=$l:a=eu;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function jm(n,t,e){let i=this.cache,s=t.length,r=Eo(e,s);Ve(i,r)||(n.uniform1iv(this.addr,r),Ge(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||iu,r[a])}function Qm(n,t,e){let i=this.cache,s=t.length,r=Eo(e,s);Ve(i,r)||(n.uniform1iv(this.addr,r),Ge(i,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||su,r[a])}function t0(n,t,e){let i=this.cache,s=t.length,r=Eo(e,s);Ve(i,r)||(n.uniform1iv(this.addr,r),Ge(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||nu,r[a])}function e0(n){switch(n){case 5126:return Fm;case 35664:return Om;case 35665:return Bm;case 35666:return zm;case 35674:return km;case 35675:return Vm;case 35676:return Gm;case 5124:case 35670:return Hm;case 35667:case 35671:return Wm;case 35668:case 35672:return Xm;case 35669:case 35673:return qm;case 5125:return Ym;case 36294:return Zm;case 36295:return Jm;case 36296:return $m;case 35678:case 36198:case 36298:case 36306:case 35682:return Km;case 35679:case 36299:case 36307:return jm;case 35680:case 36300:case 36308:case 36293:return Qm;case 36289:case 36303:case 36311:case 36292:return t0}}var Kl=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Um(e.type)}},jl=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=e0(e.type)}},Ql=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},Zl=/(\w+)(\])?(\[|\.)?/g;function Vh(n,t){n.seq.push(t),n.map[t.id]=t}function n0(n,t,e){let i=n.name,s=i.length;for(Zl.lastIndex=0;;){let r=Zl.exec(i),a=Zl.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Vh(e,l===void 0?new Kl(o,n,t):new jl(o,n,t));break}else{let d=e.map[o];d===void 0&&(d=new Ql(o),Vh(e,d)),e=d}}}var bs=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);n0(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=i[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function Gh(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var i0=37297,s0=0;function r0(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Hh=new oe;function a0(n){ye._getMatrix(Hh,ye.workingColorSpace,n);let t=`mat3( ${Hh.elements.map(e=>e.toFixed(4))} )`;switch(ye.getTransfer(n)){case ks:return[t,"LinearTransferOETF"];case we:return[t,"sRGBTransferOETF"];default:return ie("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Wh(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+r0(n.getShaderSource(t),o)}else return r}function o0(n,t){let e=a0(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var l0={[vl]:"Linear",[yl]:"Reinhard",[Ml]:"Cineon",[bl]:"ACESFilmic",[wl]:"AgX",[Tl]:"Neutral",[Sl]:"Custom"};function c0(n,t){let e=l0[t];return e===void 0?(ie("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var bo=new tt;function h0(){ye.getLuminanceCoefficients(bo);let n=bo.x.toFixed(4),t=bo.y.toFixed(4),e=bo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function u0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(gr).join(`
`)}function f0(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function d0(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function gr(n){return n!==""}function Xh(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function qh(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var p0=/^[ \t]*#include +<([\w\d./]+)>/gm;function tc(n){return n.replace(p0,g0)}var m0=new Map;function g0(n,t){let e=fe[t];if(e===void 0){let i=m0.get(t);if(i!==void 0)e=fe[i],ie('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return tc(e)}var _0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Yh(n){return n.replace(_0,x0)}function x0(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Zh(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var v0={[Ci]:"SHADOWMAP_TYPE_PCF",[ms]:"SHADOWMAP_TYPE_VSM"};function y0(n){return v0[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var M0={[ui]:"ENVMAP_TYPE_CUBE",[Ri]:"ENVMAP_TYPE_CUBE",[sr]:"ENVMAP_TYPE_CUBE_UV"};function b0(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":M0[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var S0={[Ri]:"ENVMAP_MODE_REFRACTION"};function w0(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":S0[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var T0={[Ia]:"ENVMAP_BLENDING_MULTIPLY",[oh]:"ENVMAP_BLENDING_MIX",[lh]:"ENVMAP_BLENDING_ADD"};function A0(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":T0[n.combine]||"ENVMAP_BLENDING_NONE"}function E0(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function C0(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=y0(e),l=b0(e),u=w0(e),d=A0(e),h=E0(e),p=u0(e),g=f0(r),y=s.createProgram(),m,f,A=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(gr).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(gr).join(`
`),f.length>0&&(f+=`
`)):(m=[Zh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(gr).join(`
`),f=[Zh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+d:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==In?"#define TONE_MAPPING":"",e.toneMapping!==In?fe.tonemapping_pars_fragment:"",e.toneMapping!==In?c0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",fe.colorspace_pars_fragment,o0("linearToOutputTexel",e.outputColorSpace),h0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(gr).join(`
`)),a=tc(a),a=Xh(a,e),a=qh(a,e),o=tc(o),o=Xh(o,e),o=qh(o,e),a=Yh(a),o=Yh(o),e.isRawShaderMaterial!==!0&&(A=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",e.glslVersion===fr?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===fr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let x=A+m+a,b=A+f+o,E=Gh(s,s.VERTEX_SHADER,x),C=Gh(s,s.FRAGMENT_SHADER,b);s.attachShader(y,E),s.attachShader(y,C),e.index0AttributeName!==void 0?s.bindAttribLocation(y,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function V(G){if(n.debug.checkShaderErrors){let q=s.getProgramInfoLog(y)||"",et=s.getShaderInfoLog(E)||"",N=s.getShaderInfoLog(C)||"",z=q.trim(),Y=et.trim(),U=N.trim(),$=!0,W=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if($=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,y,E,C);else{let K=Wh(s,E,"vertex"),ot=Wh(s,C,"fragment");se("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+G.name+`
Material Type: `+G.type+`

Program Info Log: `+z+`
`+K+`
`+ot)}else z!==""?ie("WebGLProgram: Program Info Log:",z):(Y===""||U==="")&&(W=!1);W&&(G.diagnostics={runnable:$,programLog:z,vertexShader:{log:Y,prefix:m},fragmentShader:{log:U,prefix:f}})}s.deleteShader(E),s.deleteShader(C),v=new bs(s,y),P=d0(s,y)}let v;this.getUniforms=function(){return v===void 0&&V(this),v};let P;this.getAttributes=function(){return P===void 0&&V(this),P};let k=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return k===!1&&(k=s.getProgramParameter(y,i0)),k},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=s0++,this.cacheKey=t,this.usedTimes=1,this.program=y,this.vertexShader=E,this.fragmentShader=C,this}var R0=0,ec=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new nc(t),e.set(t,i)),i}},nc=class{constructor(t){this.id=R0++,this.code=t,this.usedTimes=0}};function P0(n){return n===pi||n===hr||n===ur}function I0(n,t,e,i,s,r){let a=new Hs,o=new ec,c=new Set,l=[],u=new Map,d=i.logarithmicDepthBuffer,h=i.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(v){return c.add(v),v===0?"uv":`uv${v}`}function y(v,P,k,G,q,et){let N=G.fog,z=q.geometry,Y=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?G.environment:null,U=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,$=t.get(v.envMap||Y,U),W=$&&$.mapping===sr?$.image.height:null,K=p[v.type];v.precision!==null&&(h=i.getMaxPrecision(v.precision),h!==v.precision&&ie("WebGLProgram.getParameters:",v.precision,"not supported, using",h,"instead."));let ot=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Mt=ot!==void 0?ot.length:0,St=0;z.morphAttributes.position!==void 0&&(St=1),z.morphAttributes.normal!==void 0&&(St=2),z.morphAttributes.color!==void 0&&(St=3);let ne,R,T,S;if(K){let Te=zn[K];ne=Te.vertexShader,R=Te.fragmentShader}else{ne=v.vertexShader,R=v.fragmentShader;let Te=o.getVertexShaderStage(v),Se=o.getFragmentShaderStage(v);o.update(v,Te,Se),T=Te.id,S=Se.id}let L=n.getRenderTarget(),D=n.state.buffers.depth.getReversed(),O=q.isInstancedMesh===!0,B=q.isBatchedMesh===!0,ht=!!v.map,Tt=!!v.matcap,ut=!!$,xt=!!v.aoMap,yt=!!v.lightMap,At=!!v.bumpMap&&v.wireframe===!1,Zt=!!v.normalMap,te=!!v.displacementMap,Kt=!!v.emissiveMap,he=!!v.metalnessMap,ge=!!v.roughnessMap,X=v.anisotropy>0,Pe=v.clearcoat>0,ve=v.dispersion>0,I=v.retroreflectivity>0,_=v.iridescence>0,Q=v.sheen>0,rt=v.transmission>0,lt=X&&!!v.anisotropyMap,Ct=Pe&&!!v.clearcoatMap,Lt=Pe&&!!v.clearcoatNormalMap,ft=Pe&&!!v.clearcoatRoughnessMap,pt=_&&!!v.iridescenceMap,Ot=_&&!!v.iridescenceThicknessMap,Rt=Q&&!!v.sheenColorMap,wt=Q&&!!v.sheenRoughnessMap,Bt=!!v.specularMap,Ht=!!v.specularColorMap,$t=!!v.specularIntensityMap,ae=rt&&!!v.transmissionMap,H=rt&&!!v.thicknessMap,Nt=!!v.gradientMap,gt=!!v.alphaMap,Ut=v.alphaTest>0,kt=!!v.alphaHash,vt=!!v.extensions,jt=In;v.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(jt=n.toneMapping);let Yt={shaderID:K,shaderType:v.type,shaderName:v.name,vertexShader:ne,fragmentShader:R,defines:v.defines,customVertexShaderID:T,customFragmentShaderID:S,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:h,batching:B,batchingColor:B&&q._colorsTexture!==null,instancing:O,instancingColor:O&&q.instanceColor!==null,instancingMorph:O&&q.morphTexture!==null,outputColorSpace:L===null?n.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:ye.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:ht,matcap:Tt,envMap:ut,envMapMode:ut&&$.mapping,envMapCubeUVHeight:W,aoMap:xt,lightMap:yt,bumpMap:At,normalMap:Zt,displacementMap:te,emissiveMap:Kt,normalMapObjectSpace:Zt&&v.normalMapType===uh,normalMapTangentSpace:Zt&&v.normalMapType===xo,packedNormalMap:Zt&&v.normalMapType===xo&&P0(v.normalMap.format),metalnessMap:he,roughnessMap:ge,anisotropy:X,anisotropyMap:lt,clearcoat:Pe,clearcoatMap:Ct,clearcoatNormalMap:Lt,clearcoatRoughnessMap:ft,dispersion:ve,retroreflection:I,iridescence:_,iridescenceMap:pt,iridescenceThicknessMap:Ot,sheen:Q,sheenColorMap:Rt,sheenRoughnessMap:wt,specularMap:Bt,specularColorMap:Ht,specularIntensityMap:$t,transmission:rt,transmissionMap:ae,thicknessMap:H,gradientMap:Nt,opaque:v.transparent===!1&&v.blending===gs&&v.alphaToCoverage===!1,alphaMap:gt,alphaTest:Ut,alphaHash:kt,combine:v.combine,mapUv:ht&&g(v.map.channel),aoMapUv:xt&&g(v.aoMap.channel),lightMapUv:yt&&g(v.lightMap.channel),bumpMapUv:At&&g(v.bumpMap.channel),normalMapUv:Zt&&g(v.normalMap.channel),displacementMapUv:te&&g(v.displacementMap.channel),emissiveMapUv:Kt&&g(v.emissiveMap.channel),metalnessMapUv:he&&g(v.metalnessMap.channel),roughnessMapUv:ge&&g(v.roughnessMap.channel),anisotropyMapUv:lt&&g(v.anisotropyMap.channel),clearcoatMapUv:Ct&&g(v.clearcoatMap.channel),clearcoatNormalMapUv:Lt&&g(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ft&&g(v.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&g(v.iridescenceMap.channel),iridescenceThicknessMapUv:Ot&&g(v.iridescenceThicknessMap.channel),sheenColorMapUv:Rt&&g(v.sheenColorMap.channel),sheenRoughnessMapUv:wt&&g(v.sheenRoughnessMap.channel),specularMapUv:Bt&&g(v.specularMap.channel),specularColorMapUv:Ht&&g(v.specularColorMap.channel),specularIntensityMapUv:$t&&g(v.specularIntensityMap.channel),transmissionMapUv:ae&&g(v.transmissionMap.channel),thicknessMapUv:H&&g(v.thicknessMap.channel),alphaMapUv:gt&&g(v.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(Zt||X),vertexNormals:!!z.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:q.isPoints===!0&&!!z.attributes.uv&&(ht||gt),fog:!!N,useFog:v.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||z.attributes.normal===void 0&&Zt===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:D,skinning:q.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:Mt,morphTextureStride:St,numSunLights:P.sun.length,numDirLights:P.directional.length,numPointLights:P.point.length,numSpotLights:P.spot.length,numSpotLightMaps:P.spotLightMap.length,numRectAreaLights:P.rectArea.length,numHemiLights:P.hemi.length,numSunLightShadows:P.sunShadowMap.length,numDirLightShadows:P.directionalShadowMap.length,numPointLightShadows:P.pointShadowMap.length,numSpotLightShadows:P.spotShadowMap.length,numSpotLightShadowsWithMaps:P.numSpotLightShadowsWithMaps,numLightProbes:P.numLightProbes,numLightProbeGrids:et.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&k.length>0,shadowMapType:n.shadowMap.type,toneMapping:jt,decodeVideoTexture:ht&&v.map.isVideoTexture===!0&&ye.getTransfer(v.map.colorSpace)===we,decodeVideoTextureEmissive:Kt&&v.emissiveMap.isVideoTexture===!0&&ye.getTransfer(v.emissiveMap.colorSpace)===we,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===sn,flipSided:v.side===nn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:vt&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(vt&&v.extensions.multiDraw===!0||B)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Yt.vertexUv1s=c.has(1),Yt.vertexUv2s=c.has(2),Yt.vertexUv3s=c.has(3),c.clear(),Yt}function m(v){let P=[];if(v.shaderID?P.push(v.shaderID):(P.push(v.customVertexShaderID),P.push(v.customFragmentShaderID)),v.defines!==void 0)for(let k in v.defines)P.push(k),P.push(v.defines[k]);return v.isRawShaderMaterial===!1&&(f(P,v),A(P,v),P.push(n.outputColorSpace)),P.push(v.customProgramCacheKey),P.join()}function f(v,P){v.push(P.precision),v.push(P.outputColorSpace),v.push(P.envMapMode),v.push(P.envMapCubeUVHeight),v.push(P.mapUv),v.push(P.alphaMapUv),v.push(P.lightMapUv),v.push(P.aoMapUv),v.push(P.bumpMapUv),v.push(P.normalMapUv),v.push(P.displacementMapUv),v.push(P.emissiveMapUv),v.push(P.metalnessMapUv),v.push(P.roughnessMapUv),v.push(P.anisotropyMapUv),v.push(P.clearcoatMapUv),v.push(P.clearcoatNormalMapUv),v.push(P.clearcoatRoughnessMapUv),v.push(P.iridescenceMapUv),v.push(P.iridescenceThicknessMapUv),v.push(P.sheenColorMapUv),v.push(P.sheenRoughnessMapUv),v.push(P.specularMapUv),v.push(P.specularColorMapUv),v.push(P.specularIntensityMapUv),v.push(P.transmissionMapUv),v.push(P.thicknessMapUv),v.push(P.combine),v.push(P.fogExp2),v.push(P.sizeAttenuation),v.push(P.morphTargetsCount),v.push(P.morphAttributeCount),v.push(P.numSunLights),v.push(P.numDirLights),v.push(P.numPointLights),v.push(P.numSpotLights),v.push(P.numSpotLightMaps),v.push(P.numHemiLights),v.push(P.numRectAreaLights),v.push(P.numSunLightShadows),v.push(P.numDirLightShadows),v.push(P.numPointLightShadows),v.push(P.numSpotLightShadows),v.push(P.numSpotLightShadowsWithMaps),v.push(P.numLightProbes),v.push(P.shadowMapType),v.push(P.toneMapping),v.push(P.numClippingPlanes),v.push(P.numClipIntersection),v.push(P.depthPacking)}function A(v,P){a.disableAll(),P.instancing&&a.enable(0),P.instancingColor&&a.enable(1),P.instancingMorph&&a.enable(2),P.matcap&&a.enable(3),P.envMap&&a.enable(4),P.normalMapObjectSpace&&a.enable(5),P.normalMapTangentSpace&&a.enable(6),P.clearcoat&&a.enable(7),P.iridescence&&a.enable(8),P.alphaTest&&a.enable(9),P.vertexColors&&a.enable(10),P.vertexAlphas&&a.enable(11),P.vertexUv1s&&a.enable(12),P.vertexUv2s&&a.enable(13),P.vertexUv3s&&a.enable(14),P.vertexTangents&&a.enable(15),P.anisotropy&&a.enable(16),P.alphaHash&&a.enable(17),P.batching&&a.enable(18),P.dispersion&&a.enable(19),P.retroreflection&&a.enable(24),P.batchingColor&&a.enable(20),P.gradientMap&&a.enable(21),P.packedNormalMap&&a.enable(22),P.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),P.fog&&a.enable(0),P.useFog&&a.enable(1),P.flatShading&&a.enable(2),P.logarithmicDepthBuffer&&a.enable(3),P.reversedDepthBuffer&&a.enable(4),P.skinning&&a.enable(5),P.morphTargets&&a.enable(6),P.morphNormals&&a.enable(7),P.morphColors&&a.enable(8),P.premultipliedAlpha&&a.enable(9),P.shadowMapEnabled&&a.enable(10),P.doubleSided&&a.enable(11),P.flipSided&&a.enable(12),P.useDepthPacking&&a.enable(13),P.dithering&&a.enable(14),P.transmission&&a.enable(15),P.sheen&&a.enable(16),P.opaque&&a.enable(17),P.pointsUvs&&a.enable(18),P.decodeVideoTexture&&a.enable(19),P.decodeVideoTextureEmissive&&a.enable(20),P.alphaToCoverage&&a.enable(21),P.numLightProbeGrids>0&&a.enable(22),P.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function x(v){let P=p[v.type],k;if(P){let G=zn[P];k=Rh.clone(G.uniforms)}else k=v.uniforms;return k}function b(v,P){let k=u.get(P);return k!==void 0?++k.usedTimes:(k=new C0(n,P,v,s),l.push(k),u.set(P,k)),k}function E(v){if(--v.usedTimes===0){let P=l.indexOf(v);l[P]=l[l.length-1],l.pop(),u.delete(v.cacheKey),v.destroy()}}function C(v){o.remove(v)}function V(){o.dispose()}return{getParameters:y,getProgramCacheKey:m,getUniforms:x,acquireProgram:b,releaseProgram:E,releaseShaderCache:C,programs:l,dispose:V}}function L0(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,c){n.get(a)[o]=c}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function N0(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function Jh(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function $h(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(h){let p=0;return h.isInstancedMesh&&(p+=2),h.isSkinnedMesh&&(p+=1),p}function o(h,p,g,y,m,f){let A=n[t];return A===void 0?(A={id:h.id,object:h,geometry:p,material:g,materialVariant:a(h),groupOrder:y,renderOrder:h.renderOrder,z:m,group:f},n[t]=A):(A.id=h.id,A.object=h,A.geometry=p,A.material=g,A.materialVariant=a(h),A.groupOrder=y,A.renderOrder=h.renderOrder,A.z=m,A.group=f),t++,A}function c(h,p,g,y,m,f,A){A.reversedDepth===!0&&(m=-m);let x=o(h,p,g,y,m,f);g.transmission>0?i.push(x):g.transparent===!0?s.push(x):e.push(x)}function l(h,p,g,y,m,f){let A=o(h,p,g,y,m,f);g.transmission>0?i.unshift(A):g.transparent===!0?s.unshift(A):e.unshift(A)}function u(h,p){e.length>1&&e.sort(h||N0),i.length>1&&i.sort(p||Jh),s.length>1&&s.sort(p||Jh)}function d(){for(let h=t,p=n.length;h<p;h++){let g=n[h];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:c,unshift:l,finish:d,sort:u}}function D0(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new $h,n.set(i,[a])):s>=r.length?(a=new $h,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function U0(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new tt,color:new re};break;case"SpotLight":e={position:new tt,direction:new tt,color:new re,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new tt,color:new re,distance:0,decay:0};break;case"HemisphereLight":e={direction:new tt,skyColor:new re,groundColor:new re};break;case"RectAreaLight":e={color:new re,position:new tt,halfWidth:new tt,halfHeight:new tt};break}return n[t.id]=e,e}}}function F0(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pe};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pe};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var O0=0;function B0(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function z0(n){let t=new U0,e=F0(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new tt);let s=new tt,r=new xe,a=new xe;function o(l){let u=0,d=0,h=0;for(let q=0;q<9;q++)i.probe[q].set(0,0,0);let p=0,g=0,y=0,m=0,f=0,A=0,x=0,b=0,E=0,C=0,V=0,v=0,P=0,k=0;l.sort(B0);for(let q=0,et=l.length;q<et;q++){let N=l[q],z=N.color,Y=N.intensity,U=N.distance,$=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===pi?$=N.shadow.map.texture:$=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)u+=z.r*Y,d+=z.g*Y,h+=z.b*Y;else if(N.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(N.sh.coefficients[W],Y);k++}else if(N.isSunLight){let W=t.get(N);if(W.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let K=N.shadow,ot=e.get(N);ot.shadowIntensity=K.intensity,ot.shadowBias=K.bias,ot.shadowNormalBias=K.normalBias,ot.shadowRadius=K.radius,ot.shadowMapSize.copy(K.mapSize).multiply(K.getFrameExtents()),i.sunShadow[g]=ot,i.sunShadowMap[g]=$;let Mt=K.getViewportCount();for(let St=0;St<Mt;St++)i.sunShadowMatrix[y+St]=K.getMatrix(St),i.sunShadowCascade[y+St]=K._cascadeData[St];y+=Mt,g++}i.sun[p]=W,p++}else if(N.isDirectionalLight){let W=t.get(N);if(W.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let K=N.shadow,ot=e.get(N);ot.shadowIntensity=K.intensity,ot.shadowBias=K.bias,ot.shadowNormalBias=K.normalBias,ot.shadowRadius=K.radius,ot.shadowMapSize=K.mapSize,i.directionalShadow[m]=ot,i.directionalShadowMap[m]=$,i.directionalShadowMatrix[m]=N.shadow.matrix,E++}i.directional[m]=W,m++}else if(N.isSpotLight){let W=t.get(N);W.position.setFromMatrixPosition(N.matrixWorld),W.color.copy(z).multiplyScalar(Y),W.distance=U,W.coneCos=Math.cos(N.angle),W.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),W.decay=N.decay,i.spot[A]=W;let K=N.shadow;if(N.map&&(i.spotLightMap[v]=N.map,v++,K.updateMatrices(N),N.castShadow&&P++),i.spotLightMatrix[A]=K.matrix,N.castShadow){let ot=e.get(N);ot.shadowIntensity=K.intensity,ot.shadowBias=K.bias,ot.shadowNormalBias=K.normalBias,ot.shadowRadius=K.radius,ot.shadowMapSize=K.mapSize,i.spotShadow[A]=ot,i.spotShadowMap[A]=$,V++}A++}else if(N.isRectAreaLight){let W=t.get(N);W.color.copy(z).multiplyScalar(Y),W.halfWidth.set(N.width*.5,0,0),W.halfHeight.set(0,N.height*.5,0),i.rectArea[x]=W,x++}else if(N.isPointLight){let W=t.get(N);if(W.color.copy(N.color).multiplyScalar(N.intensity),W.distance=N.distance,W.decay=N.decay,N.castShadow){let K=N.shadow,ot=e.get(N);ot.shadowIntensity=K.intensity,ot.shadowBias=K.bias,ot.shadowNormalBias=K.normalBias,ot.shadowRadius=K.radius,ot.shadowMapSize=K.mapSize,ot.shadowCameraNear=K.camera.near,ot.shadowCameraFar=K.camera.far,i.pointShadow[f]=ot,i.pointShadowMap[f]=$,i.pointShadowMatrix[f]=N.shadow.matrix,C++}i.point[f]=W,f++}else if(N.isHemisphereLight){let W=t.get(N);W.skyColor.copy(N.color).multiplyScalar(Y),W.groundColor.copy(N.groundColor).multiplyScalar(Y),i.hemi[b]=W,b++}}x>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Vt.LTC_FLOAT_1,i.rectAreaLTC2=Vt.LTC_FLOAT_2):(i.rectAreaLTC1=Vt.LTC_HALF_1,i.rectAreaLTC2=Vt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=h;let G=i.hash;(G.sunLength!==p||G.directionalLength!==m||G.pointLength!==f||G.spotLength!==A||G.rectAreaLength!==x||G.hemiLength!==b||G.numSunShadows!==g||G.numDirectionalShadows!==E||G.numPointShadows!==C||G.numSpotShadows!==V||G.numSpotMaps!==v||G.numLightProbes!==k)&&(i.sun.length=p,i.directional.length=m,i.spot.length=A,i.rectArea.length=x,i.point.length=f,i.hemi.length=b,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=y,i.sunShadowCascade.length=y,i.directionalShadow.length=E,i.directionalShadowMap.length=E,i.directionalShadowMatrix.length=E,i.pointShadow.length=C,i.pointShadowMap.length=C,i.pointShadowMatrix.length=C,i.spotShadow.length=V,i.spotShadowMap.length=V,i.spotLightMatrix.length=V+v-P,i.spotLightMap.length=v,i.numSpotLightShadowsWithMaps=P,i.numLightProbes=k,G.sunLength=p,G.directionalLength=m,G.pointLength=f,G.spotLength=A,G.rectAreaLength=x,G.hemiLength=b,G.numSunShadows=g,G.numDirectionalShadows=E,G.numPointShadows=C,G.numSpotShadows=V,G.numSpotMaps=v,G.numLightProbes=k,i.version=O0++)}function c(l,u){let d=0,h=0,p=0,g=0,y=0,m=0,f=u.matrixWorldInverse;for(let A=0,x=l.length;A<x;A++){let b=l[A];if(b.isSunLight){let E=i.sun[d];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(f),d++}else if(b.isDirectionalLight){let E=i.directional[h];E.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(f),h++}else if(b.isSpotLight){let E=i.spot[g];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(f),E.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(f),g++}else if(b.isRectAreaLight){let E=i.rectArea[y];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(f),a.identity(),r.copy(b.matrixWorld),r.premultiply(f),a.extractRotation(r),E.halfWidth.set(b.width*.5,0,0),E.halfHeight.set(0,b.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),y++}else if(b.isPointLight){let E=i.point[p];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(f),p++}else if(b.isHemisphereLight){let E=i.hemi[m];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(f),m++}}}return{setup:o,setupView:c,state:i}}function Kh(n){let t=new z0(n),e=[],i=[],s=[];function r(h){d.camera=h,e.length=0,i.length=0,s.length=0}function a(h){e.push(h)}function o(h){i.push(h)}function c(h){s.push(h)}function l(){t.setup(e)}function u(h){t.setupView(e,h)}let d={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:d,setupLights:l,setupLightsView:u,pushLight:a,pushShadow:o,pushLightProbeGrid:c}}function k0(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Kh(n),t.set(s,[o])):r>=a.length?(o=new Kh(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var V0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,G0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,H0=[new tt(1,0,0),new tt(-1,0,0),new tt(0,1,0),new tt(0,-1,0),new tt(0,0,1),new tt(0,0,-1)],W0=[new tt(0,-1,0),new tt(0,-1,0),new tt(0,0,1),new tt(0,0,-1),new tt(0,-1,0),new tt(0,-1,0)],jh=new xe,mr=new tt,Jl=new tt;function X0(n,t,e){let i=new cs,s=new pe,r=new pe,a=new Ee,o=new Ti,c=new ga,l={},u=e.maxTextureSize,d={[ci]:nn,[nn]:ci,[sn]:sn},h=new Fe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new pe},radius:{value:4}},vertexShader:V0,fragmentShader:G0}),p=h.clone();p.defines.HORIZONTAL_PASS=1;let g=new ze;g.setAttribute("position",new Ae(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Ue(g,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ci;let f=this.type;this.render=function(C,V,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;this.type===Wc&&(ie("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ci);let P=n.getRenderTarget(),k=n.getActiveCubeFace(),G=n.getActiveMipmapLevel(),q=n.state;q.setBlending(On),q.buffers.depth.getReversed()===!0?q.buffers.color.setClear(0,0,0,0):q.buffers.color.setClear(1,1,1,1),q.buffers.depth.setTest(!0),q.setScissorTest(!1);let et=f!==this.type;et&&V.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(z=>z.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,z=C.length;N<z;N++){let Y=C[N],U=Y.shadow;if(U===void 0){ie("WebGLShadowMap:",Y,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);let $=U.getFrameExtents();s.multiply($),r.copy(U.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/$.x),s.x=r.x*$.x,U.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/$.y),s.y=r.y*$.y,U.mapSize.y=r.y));let W=n.state.buffers.depth.getReversed();if(U.camera._reversedDepth=W,U.map===null||et===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===ms){if(Y.isPointLight){ie("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new qe(s.x,s.y,{format:pi,type:hn,minFilter:Ye,magFilter:Ye,generateMipmaps:!1}),U.map.texture.name=Y.name+".shadowMap",U.map.depthTexture=new Rn(s.x,s.y,cn),U.map.depthTexture.name=Y.name+".shadowMapDepth",U.map.depthTexture.format=Un,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Le,U.map.depthTexture.magFilter=Le}else Y.isPointLight?(U.map=new wo(s.x),U.map.depthTexture=new pa(s.x,Ln)):(U.map=new qe(s.x,s.y),U.map.depthTexture=new Rn(s.x,s.y,Ln)),U.map.depthTexture.name=Y.name+".shadowMap",U.map.depthTexture.format=Un,this.type===Ci?(U.map.depthTexture.compareFunction=W?yo:vo,U.map.depthTexture.minFilter=Ye,U.map.depthTexture.magFilter=Ye):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Le,U.map.depthTexture.magFilter=Le);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==s.x||U.map.height!==s.y)&&U.map.setSize(s.x,s.y);let K=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();Y.isPointLight!==!0&&U.updateMatrices(Y,v);for(let ot=0;ot<K;ot++){let Mt=U.getCamera(ot);if(Y.isPointLight){let St=U.camera,ne=U.matrix,R=Y.distance||St.far;R!==St.far&&(St.far=R,St.updateProjectionMatrix()),mr.setFromMatrixPosition(Y.matrixWorld),St.position.copy(mr),Jl.copy(St.position),Jl.add(H0[ot]),St.up.copy(W0[ot]),St.lookAt(Jl),St.updateMatrixWorld(),ne.makeTranslation(-mr.x,-mr.y,-mr.z),jh.multiplyMatrices(St.projectionMatrix,St.matrixWorldInverse),U._frustum.setFromProjectionMatrix(jh,St.coordinateSystem,St.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)n.setRenderTarget(U.map,ot),n.clear();else{ot===0&&(n.setRenderTarget(U.map),n.clear());let St=U.getViewport(ot);a.set(r.x*St.x,r.y*St.y,r.x*St.z,r.y*St.w),q.viewport(a)}i=U.getFrustum(ot),b(V,v,Mt,Y,this.type)}U.isPointLightShadow!==!0&&this.type===ms&&A(U,v),U.needsUpdate=!1}f=this.type,m.needsUpdate=!1,n.setRenderTarget(P,k,G)};function A(C,V){let v=t.update(y);h.defines.VSM_SAMPLES!==C.blurSamples&&(h.defines.VSM_SAMPLES=C.blurSamples,p.defines.VSM_SAMPLES=C.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),C.mapPass===null?C.mapPass=new qe(s.x,s.y,{format:pi,type:hn}):(C.mapPass.width!==C.map.width||C.mapPass.height!==C.map.height)&&C.mapPass.setSize(C.map.width,C.map.height),h.uniforms.shadow_pass.value=C.map.depthTexture,h.uniforms.resolution.value.set(C.map.width,C.map.height),h.uniforms.radius.value=C.radius,n.setRenderTarget(C.mapPass),n.clear(),n.renderBufferDirect(V,null,v,h,y,null),p.uniforms.shadow_pass.value=C.mapPass.texture,p.uniforms.resolution.value.set(C.map.width,C.map.height),p.uniforms.radius.value=C.radius,n.setRenderTarget(C.map),n.clear(),n.renderBufferDirect(V,null,v,p,y,null)}function x(C,V,v,P){let k=null,G=v.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(G!==void 0)k=G;else if(k=v.isPointLight===!0?c:o,n.localClippingEnabled&&V.clipShadows===!0&&Array.isArray(V.clippingPlanes)&&V.clippingPlanes.length!==0||V.displacementMap&&V.displacementScale!==0||V.alphaMap&&V.alphaTest>0||V.map&&V.alphaTest>0||V.alphaToCoverage===!0){let q=k.uuid,et=V.uuid,N=l[q];N===void 0&&(N={},l[q]=N);let z=N[et];z===void 0&&(z=k.clone(),N[et]=z,V.addEventListener("dispose",E)),k=z}if(k.visible=V.visible,k.wireframe=V.wireframe,P===ms?k.side=V.shadowSide!==null?V.shadowSide:V.side:k.side=V.shadowSide!==null?V.shadowSide:d[V.side],k.alphaMap=V.alphaMap,k.alphaTest=V.alphaToCoverage===!0?.5:V.alphaTest,k.map=V.map,k.clipShadows=V.clipShadows,k.clippingPlanes=V.clippingPlanes,k.clipIntersection=V.clipIntersection,k.displacementMap=V.displacementMap,k.displacementScale=V.displacementScale,k.displacementBias=V.displacementBias,k.wireframeLinewidth=V.wireframeLinewidth,k.linewidth=V.linewidth,v.isPointLight===!0&&k.isMeshDistanceMaterial===!0){let q=n.properties.get(k);q.light=v}return k}function b(C,V,v,P,k){if(C.visible===!1)return;if(C.layers.test(V.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&k===ms)&&(!C.frustumCulled||C.intersectsFrustum(i))){C.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,C.matrixWorld);let et=t.update(C),N=C.material;if(Array.isArray(N)){let z=et.groups;for(let Y=0,U=z.length;Y<U;Y++){let $=z[Y],W=N[$.materialIndex];if(W&&W.visible){let K=x(C,W,P,k);C.onBeforeShadow(n,C,V,v,et,K,$),n.renderBufferDirect(v,null,et,K,C,$),C.onAfterShadow(n,C,V,v,et,K,$)}}}else if(N.visible){let z=x(C,N,P,k);C.onBeforeShadow(n,C,V,v,et,z,null),n.renderBufferDirect(v,null,et,z,C,null),C.onAfterShadow(n,C,V,v,et,z,null)}}let q=C.children;for(let et=0,N=q.length;et<N;et++)b(q[et],V,v,P,k)}function E(C){C.target.removeEventListener("dispose",E);for(let v in l){let P=l[v],k=C.target.uuid;k in P&&(P[k].dispose(),delete P[k])}}}function q0(n,t){function e(){let H=!1,Nt=new Ee,gt=null,Ut=new Ee(0,0,0,0);return{setMask:function(kt){gt!==kt&&!H&&(n.colorMask(kt,kt,kt,kt),gt=kt)},setLocked:function(kt){H=kt},setClear:function(kt,vt,jt,Yt,Te){Te===!0&&(kt*=Yt,vt*=Yt,jt*=Yt),Nt.set(kt,vt,jt,Yt),Ut.equals(Nt)===!1&&(n.clearColor(kt,vt,jt,Yt),Ut.copy(Nt))},reset:function(){H=!1,gt=null,Ut.set(-1,0,0,0)}}}function i(){let H=!1,Nt=!1,gt=null,Ut=null,kt=null;return{setReversed:function(vt){if(Nt!==vt){let jt=t.get("EXT_clip_control");vt?jt.clipControlEXT(jt.LOWER_LEFT_EXT,jt.ZERO_TO_ONE_EXT):jt.clipControlEXT(jt.LOWER_LEFT_EXT,jt.NEGATIVE_ONE_TO_ONE_EXT),Nt=vt;let Yt=kt;kt=null,this.setClear(Yt)}},getReversed:function(){return Nt},setTest:function(vt){vt?L(n.DEPTH_TEST):D(n.DEPTH_TEST)},setMask:function(vt){gt!==vt&&!H&&(n.depthMask(vt),gt=vt)},setFunc:function(vt){if(Nt&&(vt=Sh[vt]),Ut!==vt){switch(vt){case Qr:n.depthFunc(n.NEVER);break;case ta:n.depthFunc(n.ALWAYS);break;case ea:n.depthFunc(n.LESS);break;case is:n.depthFunc(n.LEQUAL);break;case na:n.depthFunc(n.EQUAL);break;case ia:n.depthFunc(n.GEQUAL);break;case sa:n.depthFunc(n.GREATER);break;case ra:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Ut=vt}},setLocked:function(vt){H=vt},setClear:function(vt){kt!==vt&&(kt=vt,Nt&&(vt=1-vt),n.clearDepth(vt))},reset:function(){H=!1,gt=null,Ut=null,kt=null,Nt=!1}}}function s(){let H=!1,Nt=null,gt=null,Ut=null,kt=null,vt=null,jt=null,Yt=null,Te=null;return{setTest:function(Se){H||(Se?L(n.STENCIL_TEST):D(n.STENCIL_TEST))},setMask:function(Se){Nt!==Se&&!H&&(n.stencilMask(Se),Nt=Se)},setFunc:function(Se,fn,dn){(gt!==Se||Ut!==fn||kt!==dn)&&(n.stencilFunc(Se,fn,dn),gt=Se,Ut=fn,kt=dn)},setOp:function(Se,fn,dn){(vt!==Se||jt!==fn||Yt!==dn)&&(n.stencilOp(Se,fn,dn),vt=Se,jt=fn,Yt=dn)},setLocked:function(Se){H=Se},setClear:function(Se){Te!==Se&&(n.clearStencil(Se),Te=Se)},reset:function(){H=!1,Nt=null,gt=null,Ut=null,kt=null,vt=null,jt=null,Yt=null,Te=null}}}let r=new e,a=new i,o=new s,c=new WeakMap,l=new WeakMap,u={},d={},h={},p=new WeakMap,g=[],y=null,m=!1,f=null,A=null,x=null,b=null,E=null,C=null,V=null,v=new re(0,0,0),P=0,k=!1,G=null,q=null,et=null,N=null,z=null,Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,$=0,W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(W)[1]),U=$>=1):W.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),U=$>=2);let K=null,ot={},Mt=n.getParameter(n.SCISSOR_BOX),St=n.getParameter(n.VIEWPORT),ne=new Ee().fromArray(Mt),R=new Ee().fromArray(St);function T(H,Nt,gt,Ut){let kt=new Uint8Array(4),vt=n.createTexture();n.bindTexture(H,vt),n.texParameteri(H,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(H,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let jt=0;jt<gt;jt++)H===n.TEXTURE_3D||H===n.TEXTURE_2D_ARRAY?n.texImage3D(Nt,0,n.RGBA,1,1,Ut,0,n.RGBA,n.UNSIGNED_BYTE,kt):n.texImage2D(Nt+jt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,kt);return vt}let S={};S[n.TEXTURE_2D]=T(n.TEXTURE_2D,n.TEXTURE_2D,1),S[n.TEXTURE_CUBE_MAP]=T(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),S[n.TEXTURE_2D_ARRAY]=T(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),S[n.TEXTURE_3D]=T(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),L(n.DEPTH_TEST),a.setFunc(is),At(!1),Zt(dl),L(n.CULL_FACE),xt(On);function L(H){u[H]!==!0&&(n.enable(H),u[H]=!0)}function D(H){u[H]!==!1&&(n.disable(H),u[H]=!1)}function O(H,Nt){return h[H]!==Nt?(n.bindFramebuffer(H,Nt),h[H]=Nt,H===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=Nt),H===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=Nt),!0):!1}function B(H,Nt){let gt=g,Ut=!1;if(H){gt=p.get(Nt),gt===void 0&&(gt=[],p.set(Nt,gt));let kt=H.textures;if(gt.length!==kt.length||gt[0]!==n.COLOR_ATTACHMENT0){for(let vt=0,jt=kt.length;vt<jt;vt++)gt[vt]=n.COLOR_ATTACHMENT0+vt;gt.length=kt.length,Ut=!0}}else gt[0]!==n.BACK&&(gt[0]=n.BACK,Ut=!0);Ut&&n.drawBuffers(gt)}function ht(H){return y!==H?(n.useProgram(H),y=H,!0):!1}let Tt={[Pn]:n.FUNC_ADD,[Xc]:n.FUNC_SUBTRACT,[qc]:n.FUNC_REVERSE_SUBTRACT};Tt[Yc]=n.MIN,Tt[Zc]=n.MAX;let ut={[Jc]:n.ZERO,[hi]:n.ONE,[$c]:n.SRC_COLOR,[_l]:n.SRC_ALPHA,[nh]:n.SRC_ALPHA_SATURATE,[th]:n.DST_COLOR,[jc]:n.DST_ALPHA,[Kc]:n.ONE_MINUS_SRC_COLOR,[xl]:n.ONE_MINUS_SRC_ALPHA,[eh]:n.ONE_MINUS_DST_COLOR,[Qc]:n.ONE_MINUS_DST_ALPHA,[ih]:n.CONSTANT_COLOR,[sh]:n.ONE_MINUS_CONSTANT_COLOR,[rh]:n.CONSTANT_ALPHA,[ah]:n.ONE_MINUS_CONSTANT_ALPHA};function xt(H,Nt,gt,Ut,kt,vt,jt,Yt,Te,Se){if(H===On){m===!0&&(D(n.BLEND),m=!1);return}if(m===!1&&(L(n.BLEND),m=!0),H!==_s){if(H!==f||Se!==k){if((A!==Pn||E!==Pn)&&(n.blendEquation(n.FUNC_ADD),A=Pn,E=Pn),Se)switch(H){case gs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case pl:n.blendFunc(n.ONE,n.ONE);break;case ml:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case gl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:se("WebGLState: Invalid blending: ",H);break}else switch(H){case gs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case pl:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case ml:se("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case gl:se("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:se("WebGLState: Invalid blending: ",H);break}x=null,b=null,C=null,V=null,v.set(0,0,0),P=0,f=H,k=Se}return}kt=kt||Nt,vt=vt||gt,jt=jt||Ut,(Nt!==A||kt!==E)&&(n.blendEquationSeparate(Tt[Nt],Tt[kt]),A=Nt,E=kt),(gt!==x||Ut!==b||vt!==C||jt!==V)&&(n.blendFuncSeparate(ut[gt],ut[Ut],ut[vt],ut[jt]),x=gt,b=Ut,C=vt,V=jt),(Yt.equals(v)===!1||Te!==P)&&(n.blendColor(Yt.r,Yt.g,Yt.b,Te),v.copy(Yt),P=Te),f=H,k=!1}function yt(H,Nt){H.side===sn?D(n.CULL_FACE):L(n.CULL_FACE);let gt=H.side===nn;Nt&&(gt=!gt),At(gt),H.blending===gs&&H.transparent===!1?xt(On):xt(H.blending,H.blendEquation,H.blendSrc,H.blendDst,H.blendEquationAlpha,H.blendSrcAlpha,H.blendDstAlpha,H.blendColor,H.blendAlpha,H.premultipliedAlpha),a.setFunc(H.depthFunc),a.setTest(H.depthTest),a.setMask(H.depthWrite),r.setMask(H.colorWrite);let Ut=H.stencilWrite;o.setTest(Ut),Ut&&(o.setMask(H.stencilWriteMask),o.setFunc(H.stencilFunc,H.stencilRef,H.stencilFuncMask),o.setOp(H.stencilFail,H.stencilZFail,H.stencilZPass)),Kt(H.polygonOffset,H.polygonOffsetFactor,H.polygonOffsetUnits),H.alphaToCoverage===!0?L(n.SAMPLE_ALPHA_TO_COVERAGE):D(n.SAMPLE_ALPHA_TO_COVERAGE)}function At(H){G!==H&&(H?n.frontFace(n.CW):n.frontFace(n.CCW),G=H)}function Zt(H){H!==Gc?(L(n.CULL_FACE),H!==q&&(H===dl?n.cullFace(n.BACK):H===Hc?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):D(n.CULL_FACE),q=H}function te(H){H!==et&&(U&&n.lineWidth(H),et=H)}function Kt(H,Nt,gt){H?(L(n.POLYGON_OFFSET_FILL),(N!==Nt||z!==gt)&&(N=Nt,z=gt,a.getReversed()&&(Nt=-Nt),n.polygonOffset(Nt,gt))):D(n.POLYGON_OFFSET_FILL)}function he(H){H?L(n.SCISSOR_TEST):D(n.SCISSOR_TEST)}function ge(H){H===void 0&&(H=n.TEXTURE0+Y-1),K!==H&&(n.activeTexture(H),K=H)}function X(H,Nt,gt){gt===void 0&&(K===null?gt=n.TEXTURE0+Y-1:gt=K);let Ut=ot[gt];Ut===void 0&&(Ut={type:void 0,texture:void 0},ot[gt]=Ut),(Ut.type!==H||Ut.texture!==Nt)&&(K!==gt&&(n.activeTexture(gt),K=gt),n.bindTexture(H,Nt||S[H]),Ut.type=H,Ut.texture=Nt)}function Pe(){let H=ot[K];H!==void 0&&H.type!==void 0&&(n.bindTexture(H.type,null),H.type=void 0,H.texture=void 0)}function ve(){try{n.compressedTexImage2D(...arguments)}catch(H){se("WebGLState:",H)}}function I(){try{n.compressedTexImage3D(...arguments)}catch(H){se("WebGLState:",H)}}function _(){try{n.texSubImage2D(...arguments)}catch(H){se("WebGLState:",H)}}function Q(){try{n.texSubImage3D(...arguments)}catch(H){se("WebGLState:",H)}}function rt(){try{n.compressedTexSubImage2D(...arguments)}catch(H){se("WebGLState:",H)}}function lt(){try{n.compressedTexSubImage3D(...arguments)}catch(H){se("WebGLState:",H)}}function Ct(){try{n.texStorage2D(...arguments)}catch(H){se("WebGLState:",H)}}function Lt(){try{n.texStorage3D(...arguments)}catch(H){se("WebGLState:",H)}}function ft(){try{n.texImage2D(...arguments)}catch(H){se("WebGLState:",H)}}function pt(){try{n.texImage3D(...arguments)}catch(H){se("WebGLState:",H)}}function Ot(H){return d[H]!==void 0?d[H]:n.getParameter(H)}function Rt(H,Nt){d[H]!==Nt&&(n.pixelStorei(H,Nt),d[H]=Nt)}function wt(H){ne.equals(H)===!1&&(n.scissor(H.x,H.y,H.z,H.w),ne.copy(H))}function Bt(H){R.equals(H)===!1&&(n.viewport(H.x,H.y,H.z,H.w),R.copy(H))}function Ht(H,Nt){let gt=l.get(Nt);gt===void 0&&(gt=new WeakMap,l.set(Nt,gt));let Ut=gt.get(H);Ut===void 0&&(Ut=n.getUniformBlockIndex(Nt,H.name),gt.set(H,Ut))}function $t(H,Nt){let Ut=l.get(Nt).get(H);c.get(Nt)!==Ut&&(n.uniformBlockBinding(Nt,Ut,H.__bindingPointIndex),c.set(Nt,Ut))}function ae(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},d={},K=null,ot={},h={},p=new WeakMap,g=[],y=null,m=!1,f=null,A=null,x=null,b=null,E=null,C=null,V=null,v=new re(0,0,0),P=0,k=!1,G=null,q=null,et=null,N=null,z=null,ne.set(0,0,n.canvas.width,n.canvas.height),R.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:L,disable:D,bindFramebuffer:O,drawBuffers:B,useProgram:ht,setBlending:xt,setMaterial:yt,setFlipSided:At,setCullFace:Zt,setLineWidth:te,setPolygonOffset:Kt,setScissorTest:he,activeTexture:ge,bindTexture:X,unbindTexture:Pe,compressedTexImage2D:ve,compressedTexImage3D:I,texImage2D:ft,texImage3D:pt,pixelStorei:Rt,getParameter:Ot,updateUBOMapping:Ht,uniformBlockBinding:$t,texStorage2D:Ct,texStorage3D:Lt,texSubImage2D:_,texSubImage3D:Q,compressedTexSubImage2D:rt,compressedTexSubImage3D:lt,scissor:wt,viewport:Bt,reset:ae}}function Y0(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new pe,u=new WeakMap,d=new Set,h,p=new WeakMap,g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(I,_){return g?new OffscreenCanvas(I,_):Vs("canvas")}function m(I,_,Q){let rt=1,lt=ve(I);if((lt.width>Q||lt.height>Q)&&(rt=Q/Math.max(lt.width,lt.height)),rt<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let Ct=Math.floor(rt*lt.width),Lt=Math.floor(rt*lt.height);h===void 0&&(h=y(Ct,Lt));let ft=_?y(Ct,Lt):h;return ft.width=Ct,ft.height=Lt,ft.getContext("2d").drawImage(I,0,0,Ct,Lt),ie("WebGLRenderer: Texture has been resized from ("+lt.width+"x"+lt.height+") to ("+Ct+"x"+Lt+")."),ft}else return"data"in I&&ie("WebGLRenderer: Image in DataTexture is too big ("+lt.width+"x"+lt.height+")."),I;return I}function f(I){return I.generateMipmaps}function A(I){n.generateMipmap(I)}function x(I){return I.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?n.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(I,_,Q,rt,lt,Ct=!1){if(I!==null){if(n[I]!==void 0)return n[I];ie("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let Lt;rt&&(Lt=t.get("EXT_texture_norm16"),Lt||ie("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ft=_;if(_===n.RED&&(Q===n.FLOAT&&(ft=n.R32F),Q===n.HALF_FLOAT&&(ft=n.R16F),Q===n.UNSIGNED_BYTE&&(ft=n.R8),Q===n.UNSIGNED_SHORT&&Lt&&(ft=Lt.R16_EXT),Q===n.SHORT&&Lt&&(ft=Lt.R16_SNORM_EXT)),_===n.RED_INTEGER&&(Q===n.UNSIGNED_BYTE&&(ft=n.R8UI),Q===n.UNSIGNED_SHORT&&(ft=n.R16UI),Q===n.UNSIGNED_INT&&(ft=n.R32UI),Q===n.BYTE&&(ft=n.R8I),Q===n.SHORT&&(ft=n.R16I),Q===n.INT&&(ft=n.R32I)),_===n.RG&&(Q===n.FLOAT&&(ft=n.RG32F),Q===n.HALF_FLOAT&&(ft=n.RG16F),Q===n.UNSIGNED_BYTE&&(ft=n.RG8),Q===n.UNSIGNED_SHORT&&Lt&&(ft=Lt.RG16_EXT),Q===n.SHORT&&Lt&&(ft=Lt.RG16_SNORM_EXT)),_===n.RG_INTEGER&&(Q===n.UNSIGNED_BYTE&&(ft=n.RG8UI),Q===n.UNSIGNED_SHORT&&(ft=n.RG16UI),Q===n.UNSIGNED_INT&&(ft=n.RG32UI),Q===n.BYTE&&(ft=n.RG8I),Q===n.SHORT&&(ft=n.RG16I),Q===n.INT&&(ft=n.RG32I)),_===n.RGB_INTEGER&&(Q===n.UNSIGNED_BYTE&&(ft=n.RGB8UI),Q===n.UNSIGNED_SHORT&&(ft=n.RGB16UI),Q===n.UNSIGNED_INT&&(ft=n.RGB32UI),Q===n.BYTE&&(ft=n.RGB8I),Q===n.SHORT&&(ft=n.RGB16I),Q===n.INT&&(ft=n.RGB32I)),_===n.RGBA_INTEGER&&(Q===n.UNSIGNED_BYTE&&(ft=n.RGBA8UI),Q===n.UNSIGNED_SHORT&&(ft=n.RGBA16UI),Q===n.UNSIGNED_INT&&(ft=n.RGBA32UI),Q===n.BYTE&&(ft=n.RGBA8I),Q===n.SHORT&&(ft=n.RGBA16I),Q===n.INT&&(ft=n.RGBA32I)),_===n.RGB&&(Q===n.UNSIGNED_SHORT&&Lt&&(ft=Lt.RGB16_EXT),Q===n.SHORT&&Lt&&(ft=Lt.RGB16_SNORM_EXT),Q===n.UNSIGNED_INT_5_9_9_9_REV&&(ft=n.RGB9_E5),Q===n.UNSIGNED_INT_10F_11F_11F_REV&&(ft=n.R11F_G11F_B10F)),_===n.RGBA){let pt=Ct?ks:ye.getTransfer(lt);Q===n.FLOAT&&(ft=n.RGBA32F),Q===n.HALF_FLOAT&&(ft=n.RGBA16F),Q===n.UNSIGNED_BYTE&&(ft=pt===we?n.SRGB8_ALPHA8:n.RGBA8),Q===n.UNSIGNED_SHORT&&Lt&&(ft=Lt.RGBA16_EXT),Q===n.SHORT&&Lt&&(ft=Lt.RGBA16_SNORM_EXT),Q===n.UNSIGNED_SHORT_4_4_4_4&&(ft=n.RGBA4),Q===n.UNSIGNED_SHORT_5_5_5_1&&(ft=n.RGB5_A1)}return(ft===n.R16F||ft===n.R32F||ft===n.RG16F||ft===n.RG32F||ft===n.RGBA16F||ft===n.RGBA32F)&&t.get("EXT_color_buffer_float"),ft}function E(I,_){let Q;return I?_===null||_===Ln||_===vs?Q=n.DEPTH24_STENCIL8:_===cn?Q=n.DEPTH32F_STENCIL8:_===xs&&(Q=n.DEPTH24_STENCIL8,ie("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===Ln||_===vs?Q=n.DEPTH_COMPONENT24:_===cn?Q=n.DEPTH_COMPONENT32F:_===xs&&(Q=n.DEPTH_COMPONENT16),Q}function C(I,_){return f(I)===!0||I.isFramebufferTexture&&I.minFilter!==Le&&I.minFilter!==Ye?Math.log2(Math.max(_.width,_.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?_.mipmaps.length:1}function V(I){let _=I.target;_.removeEventListener("dispose",V),P(_),_.isVideoTexture&&u.delete(_),_.isHTMLTexture&&d.delete(_)}function v(I){let _=I.target;_.removeEventListener("dispose",v),G(_)}function P(I){let _=i.get(I);if(_.__webglInit===void 0)return;let Q=I.source,rt=p.get(Q);if(rt){let lt=rt[_.__cacheKey];lt.usedTimes--,lt.usedTimes===0&&k(I),Object.keys(rt).length===0&&p.delete(Q)}i.remove(I)}function k(I){let _=i.get(I);n.deleteTexture(_.__webglTexture);let Q=I.source,rt=p.get(Q);delete rt[_.__cacheKey],a.memory.textures--}function G(I){let _=i.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),i.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let rt=0;rt<6;rt++){if(Array.isArray(_.__webglFramebuffer[rt]))for(let lt=0;lt<_.__webglFramebuffer[rt].length;lt++)n.deleteFramebuffer(_.__webglFramebuffer[rt][lt]);else n.deleteFramebuffer(_.__webglFramebuffer[rt]);_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer[rt])}else{if(Array.isArray(_.__webglFramebuffer))for(let rt=0;rt<_.__webglFramebuffer.length;rt++)n.deleteFramebuffer(_.__webglFramebuffer[rt]);else n.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&n.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let rt=0;rt<_.__webglColorRenderbuffer.length;rt++)_.__webglColorRenderbuffer[rt]&&n.deleteRenderbuffer(_.__webglColorRenderbuffer[rt]);_.__webglDepthRenderbuffer&&n.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let Q=I.textures;for(let rt=0,lt=Q.length;rt<lt;rt++){let Ct=i.get(Q[rt]);Ct.__webglTexture&&(n.deleteTexture(Ct.__webglTexture),a.memory.textures--),i.remove(Q[rt])}i.remove(I)}let q=0;function et(){q=0}function N(){return q}function z(I){q=I}function Y(){let I=q;return I>=s.maxTextures&&ie("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,I}function U(I){let _=[];return _.push(I.wrapS),_.push(I.wrapT),_.push(I.wrapR||0),_.push(I.magFilter),_.push(I.minFilter),_.push(I.anisotropy),_.push(I.internalFormat),_.push(I.format),_.push(I.type),_.push(I.generateMipmaps),_.push(I.premultiplyAlpha),_.push(I.flipY),_.push(I.unpackAlignment),_.push(I.colorSpace),_.join()}function $(I,_){let Q=i.get(I);if(I.isVideoTexture&&X(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&Q.__version!==I.version){let rt=I.image;if(rt===null)ie("WebGLRenderer: Texture marked for update but no image data found.");else if(rt.complete===!1)ie("WebGLRenderer: Texture marked for update but image is incomplete");else{D(Q,I,_);return}}else I.isExternalTexture&&(Q.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,Q.__webglTexture,n.TEXTURE0+_)}function W(I,_){let Q=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&Q.__version!==I.version){D(Q,I,_);return}else I.isExternalTexture&&(Q.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,Q.__webglTexture,n.TEXTURE0+_)}function K(I,_){let Q=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&Q.__version!==I.version){D(Q,I,_);return}e.bindTexture(n.TEXTURE_3D,Q.__webglTexture,n.TEXTURE0+_)}function ot(I,_){let Q=i.get(I);if(I.isCubeDepthTexture!==!0&&I.version>0&&Q.__version!==I.version){O(Q,I,_);return}e.bindTexture(n.TEXTURE_CUBE_MAP,Q.__webglTexture,n.TEXTURE0+_)}let Mt={[aa]:n.REPEAT,[Dn]:n.CLAMP_TO_EDGE,[oa]:n.MIRRORED_REPEAT},St={[Le]:n.NEAREST,[ch]:n.NEAREST_MIPMAP_NEAREST,[rr]:n.NEAREST_MIPMAP_LINEAR,[Ye]:n.LINEAR,[Da]:n.LINEAR_MIPMAP_NEAREST,[fi]:n.LINEAR_MIPMAP_LINEAR},ne={[dh]:n.NEVER,[xh]:n.ALWAYS,[ph]:n.LESS,[vo]:n.LEQUAL,[mh]:n.EQUAL,[yo]:n.GEQUAL,[gh]:n.GREATER,[_h]:n.NOTEQUAL};function R(I,_){if(_.type===cn&&t.has("OES_texture_float_linear")===!1&&(_.magFilter===Ye||_.magFilter===Da||_.magFilter===rr||_.magFilter===fi||_.minFilter===Ye||_.minFilter===Da||_.minFilter===rr||_.minFilter===fi)&&ie("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(I,n.TEXTURE_WRAP_S,Mt[_.wrapS]),n.texParameteri(I,n.TEXTURE_WRAP_T,Mt[_.wrapT]),(I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY)&&n.texParameteri(I,n.TEXTURE_WRAP_R,Mt[_.wrapR]),n.texParameteri(I,n.TEXTURE_MAG_FILTER,St[_.magFilter]),n.texParameteri(I,n.TEXTURE_MIN_FILTER,St[_.minFilter]),_.compareFunction&&(n.texParameteri(I,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(I,n.TEXTURE_COMPARE_FUNC,ne[_.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Le||_.minFilter!==rr&&_.minFilter!==fi||_.type===cn&&t.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let Q=t.get("EXT_texture_filter_anisotropic");n.texParameterf(I,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,s.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function T(I,_){let Q=!1;I.__webglInit===void 0&&(I.__webglInit=!0,_.addEventListener("dispose",V));let rt=_.source,lt=p.get(rt);lt===void 0&&(lt={},p.set(rt,lt));let Ct=U(_);if(Ct!==I.__cacheKey){lt[Ct]===void 0&&(lt[Ct]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,Q=!0),lt[Ct].usedTimes++;let Lt=lt[I.__cacheKey];Lt!==void 0&&(lt[I.__cacheKey].usedTimes--,Lt.usedTimes===0&&k(_)),I.__cacheKey=Ct,I.__webglTexture=lt[Ct].texture}return Q}function S(I,_,Q){return Math.floor(Math.floor(I/Q)/_)}function L(I,_,Q,rt){let Ct=I.updateRanges;if(Ct.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,_.width,_.height,Q,rt,_.data);else{Ct.sort((Rt,wt)=>Rt.start-wt.start);let Lt=0;for(let Rt=1;Rt<Ct.length;Rt++){let wt=Ct[Lt],Bt=Ct[Rt],Ht=wt.start+wt.count,$t=S(Bt.start,_.width,4),ae=S(wt.start,_.width,4);Bt.start<=Ht+1&&$t===ae&&S(Bt.start+Bt.count-1,_.width,4)===$t?wt.count=Math.max(wt.count,Bt.start+Bt.count-wt.start):(++Lt,Ct[Lt]=Bt)}Ct.length=Lt+1;let ft=e.getParameter(n.UNPACK_ROW_LENGTH),pt=e.getParameter(n.UNPACK_SKIP_PIXELS),Ot=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,_.width);for(let Rt=0,wt=Ct.length;Rt<wt;Rt++){let Bt=Ct[Rt],Ht=Math.floor(Bt.start/4),$t=Math.ceil(Bt.count/4),ae=Ht%_.width,H=Math.floor(Ht/_.width),Nt=$t,gt=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,ae),e.pixelStorei(n.UNPACK_SKIP_ROWS,H),e.texSubImage2D(n.TEXTURE_2D,0,ae,H,Nt,gt,Q,rt,_.data)}I.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,ft),e.pixelStorei(n.UNPACK_SKIP_PIXELS,pt),e.pixelStorei(n.UNPACK_SKIP_ROWS,Ot)}}function D(I,_,Q){let rt=n.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(rt=n.TEXTURE_2D_ARRAY),_.isData3DTexture&&(rt=n.TEXTURE_3D);let lt=T(I,_),Ct=_.source;e.bindTexture(rt,I.__webglTexture,n.TEXTURE0+Q);let Lt=i.get(Ct);if(Ct.version!==Lt.__version||lt===!0){if(e.activeTexture(n.TEXTURE0+Q),(typeof ImageBitmap<"u"&&_.image instanceof ImageBitmap)===!1){let gt=ye.getPrimaries(ye.workingColorSpace),Ut=_.colorSpace===$n?null:ye.getPrimaries(_.colorSpace),kt=_.colorSpace===$n||gt===Ut?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,kt)}e.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment);let pt=m(_.image,!1,s.maxTextureSize);pt=Pe(_,pt);let Ot=r.convert(_.format,_.colorSpace),Rt=r.convert(_.type),wt=b(_.internalFormat,Ot,Rt,_.normalized,_.colorSpace,_.isVideoTexture);R(rt,_);let Bt,Ht=_.mipmaps,$t=_.isVideoTexture!==!0,ae=Lt.__version===void 0||lt===!0,H=Ct.dataReady,Nt=C(_,pt);if(_.isDepthTexture)wt=E(_.format===di,_.type),ae&&($t?e.texStorage2D(n.TEXTURE_2D,1,wt,pt.width,pt.height):e.texImage2D(n.TEXTURE_2D,0,wt,pt.width,pt.height,0,Ot,Rt,null));else if(_.isDataTexture)if(Ht.length>0){$t&&ae&&e.texStorage2D(n.TEXTURE_2D,Nt,wt,Ht[0].width,Ht[0].height);for(let gt=0,Ut=Ht.length;gt<Ut;gt++)Bt=Ht[gt],$t?H&&e.texSubImage2D(n.TEXTURE_2D,gt,0,0,Bt.width,Bt.height,Ot,Rt,Bt.data):e.texImage2D(n.TEXTURE_2D,gt,wt,Bt.width,Bt.height,0,Ot,Rt,Bt.data);_.generateMipmaps=!1}else $t?(ae&&e.texStorage2D(n.TEXTURE_2D,Nt,wt,pt.width,pt.height),H&&L(_,pt,Ot,Rt)):e.texImage2D(n.TEXTURE_2D,0,wt,pt.width,pt.height,0,Ot,Rt,pt.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){$t&&ae&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Nt,wt,Ht[0].width,Ht[0].height,pt.depth);for(let gt=0,Ut=Ht.length;gt<Ut;gt++)if(Bt=Ht[gt],_.format!==un)if(Ot!==null)if($t){if(H)if(_.layerUpdates.size>0){let kt=Bl(Bt.width,Bt.height,_.format,_.type);for(let vt of _.layerUpdates){let jt=Bt.data.subarray(vt*kt/Bt.data.BYTES_PER_ELEMENT,(vt+1)*kt/Bt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,gt,0,0,vt,Bt.width,Bt.height,1,Ot,jt)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,gt,0,0,0,Bt.width,Bt.height,pt.depth,Ot,Bt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,gt,wt,Bt.width,Bt.height,pt.depth,0,Bt.data,0,0);else ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else $t?H&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,gt,0,0,0,Bt.width,Bt.height,pt.depth,Ot,Rt,Bt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,gt,wt,Bt.width,Bt.height,pt.depth,0,Ot,Rt,Bt.data);_.layerUpdates.size>0&&_.clearLayerUpdates()}else{$t&&ae&&e.texStorage2D(n.TEXTURE_2D,Nt,wt,Ht[0].width,Ht[0].height);for(let gt=0,Ut=Ht.length;gt<Ut;gt++)Bt=Ht[gt],_.format!==un?Ot!==null?$t?H&&e.compressedTexSubImage2D(n.TEXTURE_2D,gt,0,0,Bt.width,Bt.height,Ot,Bt.data):e.compressedTexImage2D(n.TEXTURE_2D,gt,wt,Bt.width,Bt.height,0,Bt.data):ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):$t?H&&e.texSubImage2D(n.TEXTURE_2D,gt,0,0,Bt.width,Bt.height,Ot,Rt,Bt.data):e.texImage2D(n.TEXTURE_2D,gt,wt,Bt.width,Bt.height,0,Ot,Rt,Bt.data)}else if(_.isDataArrayTexture)if($t){if(ae&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Nt,wt,pt.width,pt.height,pt.depth),H)if(_.layerUpdates.size>0){let gt=Bl(pt.width,pt.height,_.format,_.type);for(let Ut of _.layerUpdates){let kt=pt.data.subarray(Ut*gt/pt.data.BYTES_PER_ELEMENT,(Ut+1)*gt/pt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Ut,pt.width,pt.height,1,Ot,Rt,kt)}_.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,pt.width,pt.height,pt.depth,Ot,Rt,pt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,wt,pt.width,pt.height,pt.depth,0,Ot,Rt,pt.data);else if(_.isData3DTexture)$t?(ae&&e.texStorage3D(n.TEXTURE_3D,Nt,wt,pt.width,pt.height,pt.depth),H&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,pt.width,pt.height,pt.depth,Ot,Rt,pt.data)):e.texImage3D(n.TEXTURE_3D,0,wt,pt.width,pt.height,pt.depth,0,Ot,Rt,pt.data);else if(_.isFramebufferTexture){if(ae)if($t)e.texStorage2D(n.TEXTURE_2D,Nt,wt,pt.width,pt.height);else{let gt=pt.width,Ut=pt.height;for(let kt=0;kt<Nt;kt++)e.texImage2D(n.TEXTURE_2D,kt,wt,gt,Ut,0,Ot,Rt,null),gt>>=1,Ut>>=1}}else if(_.isHTMLTexture){if("texElementImage2D"in n){let gt=n.canvas;if(gt.hasAttribute("layoutsubtree")||gt.setAttribute("layoutsubtree","true"),pt.parentNode!==gt){gt.appendChild(pt),d.add(_),gt.onpaint=Ut=>{let kt=Ut.changedElements;for(let vt of d)kt.includes(vt.image)&&(vt.needsUpdate=!0)},gt.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,pt);else{let kt=n.RGBA,vt=n.RGBA,jt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,kt,vt,jt,pt)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Ht.length>0){if($t&&ae){let gt=ve(Ht[0]);e.texStorage2D(n.TEXTURE_2D,Nt,wt,gt.width,gt.height)}for(let gt=0,Ut=Ht.length;gt<Ut;gt++)Bt=Ht[gt],$t?H&&e.texSubImage2D(n.TEXTURE_2D,gt,0,0,Ot,Rt,Bt):e.texImage2D(n.TEXTURE_2D,gt,wt,Ot,Rt,Bt);_.generateMipmaps=!1}else if($t){if(ae){let gt=ve(pt);e.texStorage2D(n.TEXTURE_2D,Nt,wt,gt.width,gt.height)}H&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,Ot,Rt,pt)}else e.texImage2D(n.TEXTURE_2D,0,wt,Ot,Rt,pt);f(_)&&A(rt),Lt.__version=Ct.version,_.onUpdate&&_.onUpdate(_)}I.__version=_.version}function O(I,_,Q){if(_.image.length!==6)return;let rt=T(I,_),lt=_.source;e.bindTexture(n.TEXTURE_CUBE_MAP,I.__webglTexture,n.TEXTURE0+Q);let Ct=i.get(lt);if(lt.version!==Ct.__version||rt===!0){e.activeTexture(n.TEXTURE0+Q);let Lt=ye.getPrimaries(ye.workingColorSpace),ft=_.colorSpace===$n?null:ye.getPrimaries(_.colorSpace),pt=_.colorSpace===$n||Lt===ft?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);let Ot=_.isCompressedTexture||_.image[0].isCompressedTexture,Rt=_.image[0]&&_.image[0].isDataTexture,wt=[];for(let vt=0;vt<6;vt++)!Ot&&!Rt?wt[vt]=m(_.image[vt],!0,s.maxCubemapSize):wt[vt]=Rt?_.image[vt].image:_.image[vt],wt[vt]=Pe(_,wt[vt]);let Bt=wt[0],Ht=r.convert(_.format,_.colorSpace),$t=r.convert(_.type),ae=b(_.internalFormat,Ht,$t,_.normalized,_.colorSpace),H=_.isVideoTexture!==!0,Nt=Ct.__version===void 0||rt===!0,gt=lt.dataReady,Ut=C(_,Bt);R(n.TEXTURE_CUBE_MAP,_);let kt;if(Ot){H&&Nt&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Ut,ae,Bt.width,Bt.height);for(let vt=0;vt<6;vt++){kt=wt[vt].mipmaps;for(let jt=0;jt<kt.length;jt++){let Yt=kt[jt];_.format!==un?Ht!==null?H?gt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,jt,0,0,Yt.width,Yt.height,Ht,Yt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,jt,ae,Yt.width,Yt.height,0,Yt.data):ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):H?gt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,jt,0,0,Yt.width,Yt.height,Ht,$t,Yt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,jt,ae,Yt.width,Yt.height,0,Ht,$t,Yt.data)}}}else{if(kt=_.mipmaps,H&&Nt){kt.length>0&&Ut++;let vt=ve(wt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Ut,ae,vt.width,vt.height)}for(let vt=0;vt<6;vt++)if(Rt){H?gt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,wt[vt].width,wt[vt].height,Ht,$t,wt[vt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,ae,wt[vt].width,wt[vt].height,0,Ht,$t,wt[vt].data);for(let jt=0;jt<kt.length;jt++){let Te=kt[jt].image[vt].image;H?gt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,jt+1,0,0,Te.width,Te.height,Ht,$t,Te.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,jt+1,ae,Te.width,Te.height,0,Ht,$t,Te.data)}}else{H?gt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,Ht,$t,wt[vt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,ae,Ht,$t,wt[vt]);for(let jt=0;jt<kt.length;jt++){let Yt=kt[jt];H?gt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,jt+1,0,0,Ht,$t,Yt.image[vt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,jt+1,ae,Ht,$t,Yt.image[vt])}}}f(_)&&A(n.TEXTURE_CUBE_MAP),Ct.__version=lt.version,_.onUpdate&&_.onUpdate(_)}I.__version=_.version}function B(I,_,Q,rt,lt,Ct){let Lt=r.convert(Q.format,Q.colorSpace),ft=r.convert(Q.type),pt=b(Q.internalFormat,Lt,ft,Q.normalized,Q.colorSpace),Ot=i.get(_),Rt=i.get(Q);if(Rt.__renderTarget=_,!Ot.__hasExternalTextures){let wt=Math.max(1,_.width>>Ct),Bt=Math.max(1,_.height>>Ct);lt===n.TEXTURE_3D||lt===n.TEXTURE_2D_ARRAY?e.texImage3D(lt,Ct,pt,wt,Bt,_.depth,0,Lt,ft,null):e.texImage2D(lt,Ct,pt,wt,Bt,0,Lt,ft,null)}e.bindFramebuffer(n.FRAMEBUFFER,I),ge(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,rt,lt,Rt.__webglTexture,0,he(_)):(lt===n.TEXTURE_2D||lt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&lt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,rt,lt,Rt.__webglTexture,Ct),e.bindFramebuffer(n.FRAMEBUFFER,null)}function ht(I,_,Q){if(n.bindRenderbuffer(n.RENDERBUFFER,I),_.depthBuffer){let rt=_.depthTexture,lt=rt&&rt.isDepthTexture?rt.type:null,Ct=E(_.stencilBuffer,lt),Lt=_.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ge(_)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,he(_),Ct,_.width,_.height):Q?n.renderbufferStorageMultisample(n.RENDERBUFFER,he(_),Ct,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,Ct,_.width,_.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Lt,n.RENDERBUFFER,I)}else{let rt=_.textures;for(let lt=0;lt<rt.length;lt++){let Ct=rt[lt],Lt=r.convert(Ct.format,Ct.colorSpace),ft=r.convert(Ct.type),pt=b(Ct.internalFormat,Lt,ft,Ct.normalized,Ct.colorSpace);ge(_)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,he(_),pt,_.width,_.height):Q?n.renderbufferStorageMultisample(n.RENDERBUFFER,he(_),pt,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,pt,_.width,_.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Tt(I,_,Q){let rt=_.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,I),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let lt=i.get(_.depthTexture);if(lt.__renderTarget=_,(!lt.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),rt){if(lt.__webglInit===void 0&&(lt.__webglInit=!0,_.depthTexture.addEventListener("dispose",V)),lt.__webglTexture===void 0){lt.__webglTexture=n.createTexture(),e.bindTexture(n.TEXTURE_CUBE_MAP,lt.__webglTexture),R(n.TEXTURE_CUBE_MAP,_.depthTexture);let Ot=r.convert(_.depthTexture.format),Rt=r.convert(_.depthTexture.type),wt;_.depthTexture.format===Un?wt=n.DEPTH_COMPONENT24:_.depthTexture.format===di&&(wt=n.DEPTH24_STENCIL8);for(let Bt=0;Bt<6;Bt++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,0,wt,_.width,_.height,0,Ot,Rt,null)}}else $(_.depthTexture,0);let Ct=lt.__webglTexture,Lt=he(_),ft=rt?n.TEXTURE_CUBE_MAP_POSITIVE_X+Q:n.TEXTURE_2D,pt=_.depthTexture.format===di?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(_.depthTexture.format===Un)ge(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,pt,ft,Ct,0,Lt):n.framebufferTexture2D(n.FRAMEBUFFER,pt,ft,Ct,0);else if(_.depthTexture.format===di)ge(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,pt,ft,Ct,0,Lt):n.framebufferTexture2D(n.FRAMEBUFFER,pt,ft,Ct,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ut(I){let _=i.get(I),Q=I.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==I.depthTexture){let rt=I.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),rt){let lt=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,rt.removeEventListener("dispose",lt)};rt.addEventListener("dispose",lt),_.__depthDisposeCallback=lt}_.__boundDepthTexture=rt}if(I.depthTexture&&!_.__autoAllocateDepthBuffer)if(Q)for(let rt=0;rt<6;rt++)Tt(_.__webglFramebuffer[rt],I,rt);else{let rt=I.texture.mipmaps;rt&&rt.length>0?Tt(_.__webglFramebuffer[0],I,0):Tt(_.__webglFramebuffer,I,0)}else if(Q){_.__webglDepthbuffer=[];for(let rt=0;rt<6;rt++)if(e.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[rt]),_.__webglDepthbuffer[rt]===void 0)_.__webglDepthbuffer[rt]=n.createRenderbuffer(),ht(_.__webglDepthbuffer[rt],I,!1);else{let lt=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ct=_.__webglDepthbuffer[rt];n.bindRenderbuffer(n.RENDERBUFFER,Ct),n.framebufferRenderbuffer(n.FRAMEBUFFER,lt,n.RENDERBUFFER,Ct)}}else{let rt=I.texture.mipmaps;if(rt&&rt.length>0?e.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=n.createRenderbuffer(),ht(_.__webglDepthbuffer,I,!1);else{let lt=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ct=_.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Ct),n.framebufferRenderbuffer(n.FRAMEBUFFER,lt,n.RENDERBUFFER,Ct)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function xt(I,_,Q){let rt=i.get(I);_!==void 0&&B(rt.__webglFramebuffer,I,I.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),Q!==void 0&&ut(I)}function yt(I){let _=I.texture,Q=i.get(I),rt=i.get(_);I.addEventListener("dispose",v);let lt=I.textures,Ct=I.isWebGLCubeRenderTarget===!0,Lt=lt.length>1;if(Lt||(rt.__webglTexture===void 0&&(rt.__webglTexture=n.createTexture()),rt.__version=_.version,a.memory.textures++),Ct){Q.__webglFramebuffer=[];for(let ft=0;ft<6;ft++)if(_.mipmaps&&_.mipmaps.length>0){Q.__webglFramebuffer[ft]=[];for(let pt=0;pt<_.mipmaps.length;pt++)Q.__webglFramebuffer[ft][pt]=n.createFramebuffer()}else Q.__webglFramebuffer[ft]=n.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){Q.__webglFramebuffer=[];for(let ft=0;ft<_.mipmaps.length;ft++)Q.__webglFramebuffer[ft]=n.createFramebuffer()}else Q.__webglFramebuffer=n.createFramebuffer();if(Lt)for(let ft=0,pt=lt.length;ft<pt;ft++){let Ot=i.get(lt[ft]);Ot.__webglTexture===void 0&&(Ot.__webglTexture=n.createTexture(),a.memory.textures++)}if(I.samples>0&&ge(I)===!1){Q.__webglMultisampledFramebuffer=n.createFramebuffer(),Q.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,Q.__webglMultisampledFramebuffer);for(let ft=0;ft<lt.length;ft++){let pt=lt[ft];Q.__webglColorRenderbuffer[ft]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,Q.__webglColorRenderbuffer[ft]);let Ot=r.convert(pt.format,pt.colorSpace),Rt=r.convert(pt.type),wt=b(pt.internalFormat,Ot,Rt,pt.normalized,pt.colorSpace,I.isXRRenderTarget===!0),Bt=he(I);n.renderbufferStorageMultisample(n.RENDERBUFFER,Bt,wt,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ft,n.RENDERBUFFER,Q.__webglColorRenderbuffer[ft])}n.bindRenderbuffer(n.RENDERBUFFER,null),I.depthBuffer&&(Q.__webglDepthRenderbuffer=n.createRenderbuffer(),ht(Q.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Ct){e.bindTexture(n.TEXTURE_CUBE_MAP,rt.__webglTexture),R(n.TEXTURE_CUBE_MAP,_);for(let ft=0;ft<6;ft++)if(_.mipmaps&&_.mipmaps.length>0)for(let pt=0;pt<_.mipmaps.length;pt++)B(Q.__webglFramebuffer[ft][pt],I,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,pt);else B(Q.__webglFramebuffer[ft],I,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0);f(_)&&A(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Lt){for(let ft=0,pt=lt.length;ft<pt;ft++){let Ot=lt[ft],Rt=i.get(Ot),wt=n.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(wt=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(wt,Rt.__webglTexture),R(wt,Ot),B(Q.__webglFramebuffer,I,Ot,n.COLOR_ATTACHMENT0+ft,wt,0),f(Ot)&&A(wt)}e.unbindTexture()}else{let ft=n.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ft=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(ft,rt.__webglTexture),R(ft,_),_.mipmaps&&_.mipmaps.length>0)for(let pt=0;pt<_.mipmaps.length;pt++)B(Q.__webglFramebuffer[pt],I,_,n.COLOR_ATTACHMENT0,ft,pt);else B(Q.__webglFramebuffer,I,_,n.COLOR_ATTACHMENT0,ft,0);f(_)&&A(ft),e.unbindTexture()}I.depthBuffer&&ut(I)}function At(I){let _=I.textures;for(let Q=0,rt=_.length;Q<rt;Q++){let lt=_[Q];if(f(lt)){let Ct=x(I),Lt=i.get(lt).__webglTexture;e.bindTexture(Ct,Lt),A(Ct),e.unbindTexture()}}}let Zt=[],te=[];function Kt(I){if(I.samples>0){if(ge(I)===!1){let _=I.textures,Q=I.width,rt=I.height,lt=n.COLOR_BUFFER_BIT,Ct=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Lt=i.get(I),ft=_.length>1;if(ft)for(let Ot=0;Ot<_.length;Ot++)e.bindFramebuffer(n.FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ot,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Lt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ot,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Lt.__webglMultisampledFramebuffer);let pt=I.texture.mipmaps;pt&&pt.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer);for(let Ot=0;Ot<_.length;Ot++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(lt|=n.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(lt|=n.STENCIL_BUFFER_BIT)),ft){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Lt.__webglColorRenderbuffer[Ot]);let Rt=i.get(_[Ot]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Rt,0)}n.blitFramebuffer(0,0,Q,rt,0,0,Q,rt,lt,n.NEAREST),c===!0&&(Zt.length=0,te.length=0,Zt.push(n.COLOR_ATTACHMENT0+Ot),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&(Zt.push(Ct),te.push(Ct),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,te)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Zt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ft)for(let Ot=0;Ot<_.length;Ot++){e.bindFramebuffer(n.FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ot,n.RENDERBUFFER,Lt.__webglColorRenderbuffer[Ot]);let Rt=i.get(_[Ot]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Lt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ot,n.TEXTURE_2D,Rt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Lt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&c){let _=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[_])}}}function he(I){return Math.min(s.maxSamples,I.samples)}function ge(I){let _=i.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function X(I){let _=a.render.frame;u.get(I)!==_&&(u.set(I,_),I.update())}function Pe(I,_){let Q=I.colorSpace,rt=I.format,lt=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||Q!==zs&&Q!==$n&&(ye.getTransfer(Q)===we?(rt!==un||lt!==ln)&&ie("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):se("WebGLTextures: Unsupported texture color space:",Q)),_}function ve(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=Y,this.resetTextureUnits=et,this.getTextureUnits=N,this.setTextureUnits=z,this.setTexture2D=$,this.setTexture2DArray=W,this.setTexture3D=K,this.setTextureCube=ot,this.rebindTextures=xt,this.setupRenderTarget=yt,this.updateRenderTargetMipmap=At,this.updateMultisampleRenderTarget=Kt,this.setupDepthRenderbuffer=ut,this.setupFrameBufferTexture=B,this.useMultisampledRTT=ge,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function Z0(n,t){function e(i,s=$n){let r,a=ye.getTransfer(s);if(i===ln)return n.UNSIGNED_BYTE;if(i===Fa)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Oa)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Rl)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Pl)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===El)return n.BYTE;if(i===Cl)return n.SHORT;if(i===xs)return n.UNSIGNED_SHORT;if(i===Ua)return n.INT;if(i===Ln)return n.UNSIGNED_INT;if(i===cn)return n.FLOAT;if(i===hn)return n.HALF_FLOAT;if(i===Il)return n.ALPHA;if(i===Ll)return n.RGB;if(i===un)return n.RGBA;if(i===Un)return n.DEPTH_COMPONENT;if(i===di)return n.DEPTH_STENCIL;if(i===Nl)return n.RED;if(i===Ba)return n.RED_INTEGER;if(i===pi)return n.RG;if(i===za)return n.RG_INTEGER;if(i===ka)return n.RGBA_INTEGER;if(i===ar||i===or||i===lr||i===cr)if(a===we)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ar)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===cr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ar)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===or)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===lr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===cr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Va||i===Ga||i===Ha||i===Wa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Va)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ga)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ha)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Wa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Xa||i===qa||i===Ya||i===Za||i===Ja||i===hr||i===$a)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Xa||i===qa)return a===we?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ya)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Za)return r.COMPRESSED_R11_EAC;if(i===Ja)return r.COMPRESSED_SIGNED_R11_EAC;if(i===hr)return r.COMPRESSED_RG11_EAC;if(i===$a)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ka||i===ja||i===Qa||i===to||i===eo||i===no||i===io||i===so||i===ro||i===ao||i===oo||i===lo||i===co||i===ho)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ka)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ja)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Qa)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===to)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===eo)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===no)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===io)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===so)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===ro)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ao)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===oo)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===lo)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===co)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ho)return a===we?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===uo||i===fo||i===po)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===uo)return a===we?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===fo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===po)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===mo||i===go||i===ur||i===_o)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===mo)return r.COMPRESSED_RED_RGTC1_EXT;if(i===go)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ur)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===_o)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===vs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var J0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,$0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ic=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Js(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Fe({vertexShader:J0,fragmentShader:$0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ue(new Qs(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},sc=class extends Fn{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,d=null,h=null,p=null,g=null,y=typeof XRWebGLBinding<"u",m=new ic,f={},A=e.getContextAttributes(),x=null,b=null,E=[],C=[],V=new pe,v=null,P=null,k=new an;k.viewport=new Ee;let G=new an;G.viewport=new Ee;let q=[k,G],et=new Ra,N=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(S){let L=E[S];return L===void 0&&(L=new os,E[S]=L),L.getTargetRaySpace()},this.getControllerGrip=function(S){let L=E[S];return L===void 0&&(L=new os,E[S]=L),L.getGripSpace()},this.getHand=function(S){let L=E[S];return L===void 0&&(L=new os,E[S]=L),L.getHandSpace()};function Y(S){let L=C.indexOf(S.inputSource);if(L===-1)return;let D=E[L];D!==void 0&&(D.update(S.inputSource,S.frame,l||a),D.dispatchEvent({type:S.type,data:S.inputSource}))}function U(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",$);for(let S=0;S<E.length;S++){let L=C[S];L!==null&&(C[S]=null,E[S].disconnect(L))}N=null,z=null,m.reset();for(let S in f)delete f[S];if(t.setRenderTarget(x),p=null,h=null,d=null,s=null,b=null,T.stop(),i.isPresenting=!1,t.setPixelRatio(v),t.setSize(V.width,V.height,!1),P!==null){let S=P.camera;S.fov=P.fov,S.zoom=P.zoom,S.updateProjectionMatrix(),P=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(S){r=S,i.isPresenting===!0&&ie("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(S){o=S,i.isPresenting===!0&&ie("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(S){l=S},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return d===null&&y&&(d=new XRWebGLBinding(s,e)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(S){if(s=S,s!==null){if(x=t.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",U),s.addEventListener("inputsourceschange",$),A.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(V),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let D=null,O=null,B=null;A.depth&&(B=A.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,D=A.stencil?di:Un,O=A.stencil?vs:Ln);let ht={colorFormat:e.RGBA8,depthFormat:B,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(ht),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),b=new qe(h.textureWidth,h.textureHeight,{format:un,type:ln,depthTexture:new Rn(h.textureWidth,h.textureHeight,O,void 0,void 0,void 0,void 0,void 0,void 0,D),stencilBuffer:A.stencil,colorSpace:t.outputColorSpace,samples:A.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let D={antialias:A.antialias,alpha:!0,depth:A.depth,stencil:A.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,D),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new qe(p.framebufferWidth,p.framebufferHeight,{format:un,type:ln,colorSpace:t.outputColorSpace,stencilBuffer:A.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),T.setContext(s),T.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function $(S){for(let L=0;L<S.removed.length;L++){let D=S.removed[L],O=C.indexOf(D);O>=0&&(C[O]=null,E[O].disconnect(D))}for(let L=0;L<S.added.length;L++){let D=S.added[L],O=C.indexOf(D);if(O===-1){for(let ht=0;ht<E.length;ht++)if(ht>=C.length){C.push(D),O=ht;break}else if(C[ht]===null){C[ht]=D,O=ht;break}if(O===-1)break}let B=E[O];B&&B.connect(D)}}let W=new tt,K=new tt;function ot(S,L,D){W.setFromMatrixPosition(L.matrixWorld),K.setFromMatrixPosition(D.matrixWorld);let O=W.distanceTo(K),B=L.projectionMatrix.elements,ht=D.projectionMatrix.elements,Tt=B[14]/(B[10]-1),ut=B[14]/(B[10]+1),xt=(B[9]+1)/B[5],yt=(B[9]-1)/B[5],At=(B[8]-1)/B[0],Zt=(ht[8]+1)/ht[0],te=Tt*At,Kt=Tt*Zt,he=O/(-At+Zt),ge=he*-At;if(L.matrixWorld.decompose(S.position,S.quaternion,S.scale),S.translateX(ge),S.translateZ(he),S.matrixWorld.compose(S.position,S.quaternion,S.scale),S.matrixWorldInverse.copy(S.matrixWorld).invert(),B[10]===-1)S.projectionMatrix.copy(L.projectionMatrix),S.projectionMatrixInverse.copy(L.projectionMatrixInverse);else{let X=Tt+he,Pe=ut+he,ve=te-ge,I=Kt+(O-ge),_=xt*ut/Pe*X,Q=yt*ut/Pe*X;S.projectionMatrix.makePerspective(ve,I,_,Q,X,Pe),S.projectionMatrixInverse.copy(S.projectionMatrix).invert()}}function Mt(S,L){L===null?S.matrixWorld.copy(S.matrix):S.matrixWorld.multiplyMatrices(L.matrixWorld,S.matrix),S.matrixWorldInverse.copy(S.matrixWorld).invert()}this.updateCamera=function(S){if(s===null)return;let L=S.near,D=S.far;m.texture!==null&&(m.depthNear>0&&(L=m.depthNear),m.depthFar>0&&(D=m.depthFar)),et.near=G.near=k.near=L,et.far=G.far=k.far=D,(N!==et.near||z!==et.far)&&(s.updateRenderState({depthNear:et.near,depthFar:et.far}),N=et.near,z=et.far),et.layers.mask=S.layers.mask|6,k.layers.mask=et.layers.mask&-5,G.layers.mask=et.layers.mask&-3;let O=S.parent,B=et.cameras;Mt(et,O);for(let ht=0;ht<B.length;ht++)Mt(B[ht],O);B.length===2?ot(et,k,G):et.projectionMatrix.copy(k.projectionMatrix),P===null&&S.isPerspectiveCamera&&(P={camera:S,fov:S.fov,zoom:S.zoom}),St(S,et,O)};function St(S,L,D){D===null?S.matrix.copy(L.matrixWorld):(S.matrix.copy(D.matrixWorld),S.matrix.invert(),S.matrix.multiply(L.matrixWorld)),S.matrix.decompose(S.position,S.quaternion,S.scale),S.updateMatrixWorld(!0),S.projectionMatrix.copy(L.projectionMatrix),S.projectionMatrixInverse.copy(L.projectionMatrixInverse),S.isPerspectiveCamera&&(S.fov=ca*2*Math.atan(1/S.projectionMatrix.elements[5]),S.zoom=1)}this.getCamera=function(){return et},this.getFoveation=function(){if(!(h===null&&p===null))return c},this.setFoveation=function(S){c=S,h!==null&&(h.fixedFoveation=S),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=S)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(et)},this.getCameraTexture=function(S){return f[S]};let ne=null;function R(S,L){if(u=L.getViewerPose(l||a),g=L,u!==null){let D=u.views;p!==null&&(t.setRenderTargetFramebuffer(b,p.framebuffer),t.setRenderTarget(b));let O=!1;D.length!==et.cameras.length&&(et.cameras.length=0,O=!0);for(let ut=0;ut<D.length;ut++){let xt=D[ut],yt=null;if(p!==null)yt=p.getViewport(xt);else{let Zt=d.getViewSubImage(h,xt);yt=Zt.viewport,ut===0&&(t.setRenderTargetTextures(b,Zt.colorTexture,Zt.depthStencilTexture),t.setRenderTarget(b))}let At=q[ut];At===void 0&&(At=new an,At.layers.enable(ut),At.viewport=new Ee,q[ut]=At),At.matrix.fromArray(xt.transform.matrix),At.matrix.decompose(At.position,At.quaternion,At.scale),At.projectionMatrix.fromArray(xt.projectionMatrix),At.projectionMatrixInverse.copy(At.projectionMatrix).invert(),At.viewport.set(yt.x,yt.y,yt.width,yt.height),ut===0&&(et.matrix.copy(At.matrix),et.matrix.decompose(et.position,et.quaternion,et.scale)),O===!0&&et.cameras.push(At)}let B=s.enabledFeatures;if(B&&B.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){d=i.getBinding();let ut=d.getDepthInformation(D[0]);ut&&ut.isValid&&ut.texture&&m.init(ut,s.renderState)}if(B&&B.includes("camera-access")&&y){t.state.unbindTexture(),d=i.getBinding();for(let ut=0;ut<D.length;ut++){let xt=D[ut].camera;if(xt){let yt=f[xt];yt||(yt=new Js,f[xt]=yt);let At=d.getCameraImage(xt);yt.sourceTexture=At}}}}for(let D=0;D<E.length;D++){let O=C[D],B=E[D];O!==null&&B!==void 0&&B.update(O,L,l||a)}ne&&ne(S,L),L.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:L}),g=null}let T=new Qh;T.setAnimationLoop(R),this.setAnimationLoop=function(S){ne=S},this.dispose=function(){}}},K0=new xe,ru=new oe;ru.set(-1,0,0,0,1,0,0,0,1);function j0(n,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function i(m,f){f.color.getRGB(m.fogColor.value,Ul(n)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,A,x,b){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(m,f):f.isMeshLambertMaterial?(r(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(m,f),d(m,f)):f.isMeshPhongMaterial?(r(m,f),u(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(m,f),h(m,f),f.isMeshPhysicalMaterial&&p(m,f,b)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),y(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?c(m,f,A,x):f.isSpriteMaterial?l(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===nn&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===nn&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let A=t.get(f),x=A.envMap,b=A.envMapRotation;x&&(m.envMap.value=x,m.envMapRotation.value.setFromMatrix4(K0.makeRotationFromEuler(b)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(ru),m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function c(m,f,A,x){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*A,m.scale.value=x*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function l(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function u(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function d(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function h(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,A){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===nn&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.retroreflectivity>0&&(m.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=A.texture,m.transmissionSamplerSize.value.set(A.width,A.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function y(m,f){let A=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(A.matrixWorld),m.nearDistance.value=A.shadow.camera.near,m.farDistance.value=A.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Q0(n,t,e,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(b,E){let C=E.program;i.uniformBlockBinding(b,C)}function l(b,E){let C=s[b.id];C===void 0&&(m(b),C=u(b),s[b.id]=C,b.addEventListener("dispose",A));let V=E.program;i.updateUBOMapping(b,V);let v=t.render.frame;r[b.id]!==v&&(h(b),r[b.id]=v)}function u(b){let E=d();b.__bindingPointIndex=E;let C=n.createBuffer(),V=b.__size,v=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,C),n.bufferData(n.UNIFORM_BUFFER,V,v),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,E,C),C}function d(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return se("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(b){let E=s[b.id],C=b.uniforms,V=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let v=0,P=C.length;v<P;v++){let k=C[v];if(Array.isArray(k))for(let G=0,q=k.length;G<q;G++)p(k[G],v,G,V);else p(k,v,0,V)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(b,E,C,V){if(y(b,E,C,V)===!0){let v=b.__offset,P=b.value;if(Array.isArray(P)){let k=0;for(let G=0;G<P.length;G++){let q=P[G],et=f(q);g(q,b.__data,k),typeof q!="number"&&typeof q!="boolean"&&!q.isMatrix3&&!ArrayBuffer.isView(q)&&(k+=et.storage/Float32Array.BYTES_PER_ELEMENT)}}else g(P,b.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,v,b.__data)}}function g(b,E,C){typeof b=="number"||typeof b=="boolean"?E[0]=b:b.isMatrix3?(E[0]=b.elements[0],E[1]=b.elements[1],E[2]=b.elements[2],E[3]=0,E[4]=b.elements[3],E[5]=b.elements[4],E[6]=b.elements[5],E[7]=0,E[8]=b.elements[6],E[9]=b.elements[7],E[10]=b.elements[8],E[11]=0):ArrayBuffer.isView(b)?E.set(new b.constructor(b.buffer,b.byteOffset,E.length)):b.toArray(E,C)}function y(b,E,C,V){let v=b.value,P=E+"_"+C;if(V[P]===void 0)return typeof v=="number"||typeof v=="boolean"?V[P]=v:ArrayBuffer.isView(v)?V[P]=v.slice():V[P]=v.clone(),!0;{let k=V[P];if(typeof v=="number"||typeof v=="boolean"){if(k!==v)return V[P]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(k.equals(v)===!1)return k.copy(v),!0}}return!1}function m(b){let E=b.uniforms,C=0,V=16;for(let P=0,k=E.length;P<k;P++){let G=Array.isArray(E[P])?E[P]:[E[P]];for(let q=0,et=G.length;q<et;q++){let N=G[q],z=Array.isArray(N.value)?N.value:[N.value];for(let Y=0,U=z.length;Y<U;Y++){let $=z[Y],W=f($),K=C%V,ot=K%W.boundary,Mt=K+ot;C+=ot,Mt!==0&&V-Mt<W.storage&&(C+=V-Mt),N.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=C,C+=W.storage}}}let v=C%V;return v>0&&(C+=V-v),b.__size=C,b.__cache={},this}function f(b){let E={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(E.boundary=4,E.storage=4):b.isVector2?(E.boundary=8,E.storage=8):b.isVector3||b.isColor?(E.boundary=16,E.storage=12):b.isVector4?(E.boundary=16,E.storage=16):b.isMatrix3?(E.boundary=48,E.storage=48):b.isMatrix4?(E.boundary=64,E.storage=64):b.isTexture?ie("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(E.boundary=16,E.storage=b.byteLength):ie("WebGLRenderer: Unsupported uniform value type.",b),E}function A(b){let E=b.target;E.removeEventListener("dispose",A);let C=a.indexOf(E.__bindingPointIndex);a.splice(C,1),n.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function x(){for(let b in s)n.deleteBuffer(s[b]);a=[],s={},r={}}return{bind:c,update:l,dispose:x}}var tg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Bn=null;function eg(){return Bn===null&&(Bn=new ls(tg,16,16,pi,hn),Bn.name="DFG_LUT",Bn.minFilter=Ye,Bn.magFilter=Ye,Bn.wrapS=Dn,Bn.wrapT=Dn,Bn.generateMipmaps=!1,Bn.needsUpdate=!0),Bn}var To=class{constructor(t={}){let{canvas:e=yh(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:p=ln}=t;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;let y=p,m=new Set([ka,za,Ba]),f=new Set([ln,Ln,xs,vs,Fa,Oa]),A=new Uint32Array(4),x=new Int32Array(4),b=new tt,E=null,C=null,V=[],v=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=In,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let k=this,G=!1,q=null,et=null,N=null,z=null;this._outputColorSpace=gn;let Y=0,U=0,$=null,W=-1,K=null,ot=new Ee,Mt=new Ee,St=null,ne=new re(0),R=0,T=e.width,S=e.height,L=1,D=null,O=null,B=new Ee(0,0,T,S),ht=new Ee(0,0,T,S),Tt=!1,ut=new cs,xt=!1,yt=!1,At=new xe,Zt=new tt,te=new Ee,Kt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},he=!1;function ge(){return $===null?L:1}let X=i;function Pe(M,J){return e.getContext(M,J)}let ve,I,_,Q,rt,lt,Ct,Lt,ft,pt,Ot,Rt,wt,Bt,Ht,$t,ae,H,Nt,gt,Ut,kt,vt;try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",Te,!1),e.addEventListener("webglcontextrestored",Se,!1),e.addEventListener("webglcontextcreationerror",fn,!1),X===null){let J="webgl2";if(X=Pe(J,M),X===null)throw Pe(J)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}jt()}catch(M){throw e.removeEventListener("webglcontextlost",Te,!1),e.removeEventListener("webglcontextrestored",Se,!1),e.removeEventListener("webglcontextcreationerror",fn,!1),se("WebGLRenderer: "+M.message),M}function jt(){ve=new lm(X),ve.init(),Ut=new Z0(X,ve),I=new jp(X,ve,t,Ut),_=new q0(X,ve),I.reversedDepthBuffer&&h&&_.buffers.depth.setReversed(!0),et=X.createFramebuffer(),N=X.createFramebuffer(),z=X.createFramebuffer(),Q=new um(X),rt=new L0,lt=new Y0(X,ve,_,rt,I,Ut,Q),Ct=new om(k),Lt=new df(X),kt=new $p(X,Lt),ft=new cm(X,Lt,Q,kt),pt=new dm(X,ft,Lt,kt,Q),H=new fm(X,I,lt),Ht=new Qp(rt),Ot=new I0(k,Ct,ve,I,kt,Ht),Rt=new j0(k,rt),wt=new D0,Bt=new k0(ve),ae=new Jp(k,Ct,_,pt,g,c),$t=new X0(k,pt,I),vt=new Q0(X,Q,I,_),Nt=new Kp(X,ve,Q),gt=new hm(X,ve,Q),Q.programs=Ot.programs,k.capabilities=I,k.extensions=ve,k.properties=rt,k.renderLists=wt,k.shadowMap=$t,k.state=_,k.info=Q}y!==ln&&(P=new mm(y,e.width,e.height,o,s,r));let Yt=new sc(k,X);this.xr=Yt,this.getContext=function(){return X},this.getContextAttributes=function(){return X.getContextAttributes()},this.forceContextLoss=function(){let M=ve.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=ve.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return L},this.setPixelRatio=function(M){M!==void 0&&(L=M,this.setSize(T,S,!1))},this.getSize=function(M){return M.set(T,S)},this.setSize=function(M,J,ct=!0){if(Yt.isPresenting){ie("WebGLRenderer: Can't change size while VR device is presenting.");return}T=M,S=J,e.width=Math.floor(M*L),e.height=Math.floor(J*L),ct===!0&&(e.style.width=M+"px",e.style.height=J+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,M,J)},this.getDrawingBufferSize=function(M){return M.set(T*L,S*L).floor()},this.setDrawingBufferSize=function(M,J,ct){T=M,S=J,L=ct,e.width=Math.floor(M*ct),e.height=Math.floor(J*ct),this.setViewport(0,0,M,J)},this.setEffects=function(M){if(y===ln){se("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let J=0;J<M.length;J++)if(M[J].isOutputPass===!0){ie("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(ot)},this.getViewport=function(M){return M.copy(B)},this.setViewport=function(M,J,ct,it){M.isVector4?B.set(M.x,M.y,M.z,M.w):B.set(M,J,ct,it),_.viewport(ot.copy(B).multiplyScalar(L).round())},this.getScissor=function(M){return M.copy(ht)},this.setScissor=function(M,J,ct,it){M.isVector4?ht.set(M.x,M.y,M.z,M.w):ht.set(M,J,ct,it),_.scissor(Mt.copy(ht).multiplyScalar(L).round())},this.getScissorTest=function(){return Tt},this.setScissorTest=function(M){_.setScissorTest(Tt=M)},this.setOpaqueSort=function(M){D=M},this.setTransparentSort=function(M){O=M},this.getClearColor=function(M){return M.copy(ae.getClearColor())},this.setClearColor=function(){ae.setClearColor(...arguments)},this.getClearAlpha=function(){return ae.getClearAlpha()},this.setClearAlpha=function(){ae.setClearAlpha(...arguments)},this.clear=function(M=!0,J=!0,ct=!0){let it=0;if(M){let nt=!1;if($!==null){let Dt=$.texture.format;nt=m.has(Dt)}if(nt){let Dt=$.texture.type,Et=f.has(Dt),Ft=ae.getClearColor(),Xt=ae.getClearAlpha(),Jt=Ft.r,le=Ft.g,de=Ft.b;Et?(A[0]=Jt,A[1]=le,A[2]=de,A[3]=Xt,X.clearBufferuiv(X.COLOR,0,A)):(x[0]=Jt,x[1]=le,x[2]=de,x[3]=Xt,X.clearBufferiv(X.COLOR,0,x))}else it|=X.COLOR_BUFFER_BIT}J&&(it|=X.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ct&&(it|=X.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),it!==0&&X.clear(it)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),q=M},this.dispose=function(){e.removeEventListener("webglcontextlost",Te,!1),e.removeEventListener("webglcontextrestored",Se,!1),e.removeEventListener("webglcontextcreationerror",fn,!1),ae.dispose(),wt.dispose(),Bt.dispose(),rt.dispose(),Ct.dispose(),pt.dispose(),kt.dispose(),vt.dispose(),Ot.dispose(),Yt.dispose(),Yt.removeEventListener("sessionstart",br),Yt.removeEventListener("sessionend",zi),Ie.stop()};function Te(M){M.preventDefault(),Dl("WebGLRenderer: Context Lost."),G=!0}function Se(){Dl("WebGLRenderer: Context Restored."),G=!1;let M=Q.autoReset,J=$t.enabled,ct=$t.autoUpdate,it=$t.needsUpdate,nt=$t.type;jt(),Q.autoReset=M,$t.enabled=J,$t.autoUpdate=ct,$t.needsUpdate=it,$t.type=nt}function fn(M){se("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function dn(M){let J=M.target;J.removeEventListener("dispose",dn),Po(J)}function Po(M){Mr(M),rt.remove(M)}function Mr(M){let J=rt.get(M).programs;J!==void 0&&(J.forEach(function(ct){Ot.releaseProgram(ct)}),M.isShaderMaterial&&Ot.releaseShaderCache(M))}this.renderBufferDirect=function(M,J,ct,it,nt,Dt){J===null&&(J=Kt);let Et=nt.isMesh&&nt.matrixWorld.determinantAffine()<0,Ft=Tr(M,J,ct,it,nt);_.setMaterial(it,Et);let Xt=ct.index,Jt=1;if(it.wireframe===!0){if(Xt=ft.getWireframeAttribute(ct),Xt===void 0)return;Jt=2}let le=ct.drawRange,de=ct.attributes.position,F=le.start*Jt,Z=(le.start+le.count)*Jt;Dt!==null&&(F=Math.max(F,Dt.start*Jt),Z=Math.min(Z,(Dt.start+Dt.count)*Jt)),Xt!==null?(F=Math.max(F,0),Z=Math.min(Z,Xt.count)):de!=null&&(F=Math.max(F,0),Z=Math.min(Z,de.count));let st=Z-F;if(st<0||st===1/0)return;kt.setup(nt,it,Ft,ct,Xt);let dt,_t=Nt;if(Xt!==null&&(dt=Lt.get(Xt),_t=gt,_t.setIndex(dt)),nt.isMesh)it.wireframe===!0?(_.setLineWidth(it.wireframeLinewidth*ge()),_t.setMode(X.LINES)):_t.setMode(X.TRIANGLES);else if(nt.isLine){let j=it.linewidth;j===void 0&&(j=1),_.setLineWidth(j*ge()),nt.isLineSegments?_t.setMode(X.LINES):nt.isLineLoop?_t.setMode(X.LINE_LOOP):_t.setMode(X.LINE_STRIP)}else nt.isPoints?_t.setMode(X.POINTS):nt.isSprite&&_t.setMode(X.TRIANGLES);if(nt.isBatchedMesh)if(ve.get("WEBGL_multi_draw"))_t.renderMultiDraw(nt._multiDrawStarts,nt._multiDrawCounts,nt._multiDrawCount);else{let j=nt._multiDrawStarts,at=nt._multiDrawCounts,zt=nt._multiDrawCount,bt=Xt?Lt.get(Xt).bytesPerElement:1,Pt=rt.get(it).currentProgram.getUniforms();for(let Wt=0;Wt<zt;Wt++)Pt.setValue(X,"_gl_DrawID",Wt),_t.render(j[Wt]/bt,at[Wt])}else if(nt.isInstancedMesh)_t.renderInstances(F,st,nt.count);else if(ct.isInstancedBufferGeometry){let j=ct._maxInstanceCount!==void 0?ct._maxInstanceCount:1/0,at=Math.min(ct.instanceCount,j);_t.renderInstances(F,st,at)}else _t.render(F,st)};function Es(M,J,ct,it){q!==null&&M.isNodeMaterial&&q.setObject(it,M),xt===!0&&Ht.setState(M,ct,!1),M.transparent===!0&&M.side===sn&&M.forceSinglePass===!1?(M.side=nn,M.needsUpdate=!0,Vi(M,J,it),M.side=ci,M.needsUpdate=!0,Vi(M,J,it),M.side=sn):Vi(M,J,it)}this.compile=function(M,J,ct=null){ct===null&&(ct=M),q!==null&&q.renderStart(M,J,ct),C=Bt.get(ct),C.init(J),v.push(C),ct.traverseVisible(function(nt){nt.isLight&&nt.layers.test(J.layers)&&(C.pushLight(nt),nt.castShadow&&C.pushShadow(nt))}),M!==ct&&M.traverseVisible(function(nt){nt.isLight&&nt.layers.test(J.layers)&&(C.pushLight(nt),nt.castShadow&&C.pushShadow(nt))}),C.setupLights(),q!==null&&q.updateLights(C.state.lightsArray),yt=this.localClippingEnabled,xt=Ht.init(this.clippingPlanes,yt),xt===!0&&Ht.setGlobalState(this.clippingPlanes,J),q!==null&&$t.render(C.state.shadowsArray,ct,J);let it=new Set;return M.traverse(function(nt){if(!(nt.isMesh||nt.isPoints||nt.isLine||nt.isSprite))return;let Dt=nt.material;if(Dt)if(Array.isArray(Dt))for(let Et=0;Et<Dt.length;Et++){let Ft=Dt[Et];Es(Ft,ct,J,nt),it.add(Ft)}else Es(Dt,ct,J,nt),it.add(Dt)}),C=v.pop(),q!==null&&q.renderEnd(),it},this.compileAsync=function(M,J,ct=null){let it=this.compile(M,J,ct);return new Promise(nt=>{function Dt(){if(it.forEach(function(Et){let Xt=rt.get(Et).currentProgram;(Xt===void 0||Xt.isReady())&&it.delete(Et)}),it.size===0){nt(M);return}setTimeout(Dt,10)}ve.get("KHR_parallel_shader_compile")!==null?Dt():setTimeout(Dt,10)})};let Bi=null;function Io(M){Bi&&Bi(M)}function br(){Ie.stop()}function zi(){Ie.start()}let Ie=new Qh;Ie.setAnimationLoop(Io),typeof self<"u"&&Ie.setContext(self),this.setAnimationLoop=function(M){Bi=M,Yt.setAnimationLoop(M),M===null?Ie.stop():Ie.start()},Yt.addEventListener("sessionstart",br),Yt.addEventListener("sessionend",zi),this.render=function(M,J){if(J!==void 0&&J.isCamera!==!0){se("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(G===!0)return;q!==null&&q.renderStart(M,J);let ct=Yt.enabled===!0&&Yt.isPresenting===!0,it=P!==null&&($===null||ct)&&P.begin(k,$);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),J.parent===null&&J.matrixWorldAutoUpdate===!0&&J.updateMatrixWorld(),Yt.enabled===!0&&Yt.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(Yt.cameraAutoUpdate===!0&&Yt.updateCamera(J),J=Yt.getCamera()),M.isScene===!0&&M.onBeforeRender(k,M,J,$),C=Bt.get(M,v.length),C.init(J),C.state.textureUnits=lt.getTextureUnits(),v.push(C),At.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),ut.setFromProjectionMatrix(At,En,J.reversedDepth),yt=this.localClippingEnabled,xt=Ht.init(this.clippingPlanes,yt),E=wt.get(M,V.length),E.init(),V.push(E),Yt.enabled===!0&&Yt.isPresenting===!0){let Et=k.xr.getDepthSensingMesh();Et!==null&&Cs(Et,J,-1/0,k.sortObjects)}Cs(M,J,0,k.sortObjects),E.finish(),q!==null&&q.updateLights(C.state.lightsArray),k.sortObjects===!0&&E.sort(D,O),he=Yt.enabled===!1||Yt.isPresenting===!1||Yt.hasDepthSensing()===!1,he&&ae.addToRenderList(E,M),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),xt===!0&&Ht.beginShadows();let nt=C.state.shadowsArray;if($t.render(nt,M,J),xt===!0&&Ht.endShadows(),(it&&P.hasRenderPass())===!1){let Et=E.opaque,Ft=E.transmissive;if(C.setupLights(),J.isArrayCamera){let Xt=J.cameras;if(Ft.length>0)for(let Jt=0,le=Xt.length;Jt<le;Jt++){let de=Xt[Jt];ki(Et,Ft,M,de)}he&&ae.render(M);for(let Jt=0,le=Xt.length;Jt<le;Jt++){let de=Xt[Jt];We(E,M,de,de.viewport)}}else Ft.length>0&&ki(Et,Ft,M,J),he&&ae.render(M),We(E,M,J)}$!==null&&U===0&&(lt.updateMultisampleRenderTarget($),lt.updateRenderTargetMipmap($)),it&&P.end(k),M.isScene===!0&&M.onAfterRender(k,M,J),kt.resetDefaultState(),W=-1,K=null,v.pop(),v.length>0?(C=v[v.length-1],lt.setTextureUnits(C.state.textureUnits),xt===!0&&Ht.setGlobalState(k.clippingPlanes,C.state.camera)):C=null,V.pop(),V.length>0?E=V[V.length-1]:E=null,q!==null&&q.renderEnd()};function Cs(M,J,ct,it){if(M.visible===!1)return;if(M.layers.test(J.layers)){if(M.isGroup)ct=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(J);else if(M.isLightProbeGrid)C.pushLightProbeGrid(M);else if(M.isLight)C.pushLight(M),M.castShadow&&C.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||M.intersectsFrustum(ut)){it&&te.setFromMatrixPosition(M.matrixWorld).applyMatrix4(At);let Et=pt.update(M),Ft=M.material;Ft.visible&&E.push(M,Et,Ft,ct,te.z,null,J)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||M.intersectsFrustum(ut))){let Et=pt.update(M),Ft=M.material;if(it&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),te.copy(M.boundingSphere.center)):(Et.boundingSphere===null&&Et.computeBoundingSphere(),te.copy(Et.boundingSphere.center)),te.applyMatrix4(M.matrixWorld).applyMatrix4(At)),Array.isArray(Ft)){let Xt=Et.groups;for(let Jt=0,le=Xt.length;Jt<le;Jt++){let de=Xt[Jt],F=Ft[de.materialIndex];F&&F.visible&&E.push(M,Et,F,ct,te.z,de,J)}}else Ft.visible&&E.push(M,Et,Ft,ct,te.z,null,J)}}let Dt=M.children;for(let Et=0,Ft=Dt.length;Et<Ft;Et++)Cs(Dt[Et],J,ct,it)}function We(M,J,ct,it){let{opaque:nt,transmissive:Dt,transparent:Et}=M;C.setupLightsView(ct),xt===!0&&Ht.setGlobalState(k.clippingPlanes,ct),it&&_.viewport(ot.copy(it)),nt.length>0&&Rs(nt,J,ct),Dt.length>0&&Rs(Dt,J,ct),Et.length>0&&Rs(Et,J,ct),_.buffers.depth.setTest(!0),_.buffers.depth.setMask(!0),_.buffers.color.setMask(!0),_.setPolygonOffset(!1)}function ki(M,J,ct,it){if((ct.isScene===!0?ct.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[it.id]===void 0){let F=ve.has("EXT_color_buffer_half_float")||ve.has("EXT_color_buffer_float");C.state.transmissionRenderTarget[it.id]=new qe(1,1,{generateMipmaps:!0,type:F?hn:ln,minFilter:fi,samples:Math.max(4,I.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ye.workingColorSpace})}let Dt=C.state.transmissionRenderTarget[it.id],Et=it.viewport||ot;Dt.setSize(Et.z*k.transmissionResolutionScale,Et.w*k.transmissionResolutionScale);let Ft=k.getRenderTarget(),Xt=k.getActiveCubeFace(),Jt=k.getActiveMipmapLevel();k.setRenderTarget(Dt),k.getClearColor(ne),R=k.getClearAlpha(),R<1&&k.setClearColor(16777215,.5),k.clear(),he&&ae.render(ct);let le=k.toneMapping;k.toneMapping=In;let de=it.viewport;if(it.viewport!==void 0&&(it.viewport=void 0),C.setupLightsView(it),xt===!0&&Ht.setGlobalState(k.clippingPlanes,it),Rs(M,ct,it),lt.updateMultisampleRenderTarget(Dt),lt.updateRenderTargetMipmap(Dt),ve.has("WEBGL_multisampled_render_to_texture")===!1){let F=!1;for(let Z=0,st=J.length;Z<st;Z++){let dt=J[Z],{object:_t,geometry:j,material:at,group:zt}=dt;if(at.side===sn&&_t.layers.test(it.layers)){let bt=at.side;at.side=nn,at.needsUpdate=!0,De(_t,ct,it,j,at,zt),at.side=bt,at.needsUpdate=!0,F=!0}}F===!0&&(lt.updateMultisampleRenderTarget(Dt),lt.updateRenderTargetMipmap(Dt))}k.setRenderTarget(Ft,Xt,Jt),k.setClearColor(ne,R),de!==void 0&&(it.viewport=de),k.toneMapping=le}function Rs(M,J,ct){let it=J.isScene===!0?J.overrideMaterial:null;for(let nt=0,Dt=M.length;nt<Dt;nt++){let Et=M[nt],{object:Ft,geometry:Xt,group:Jt}=Et,le=Et.material;le.allowOverride===!0&&it!==null&&(le=it),Ft.layers.test(ct.layers)&&De(Ft,J,ct,Xt,le,Jt)}}function De(M,J,ct,it,nt,Dt){q!==null&&nt.isNodeMaterial&&q.setObject(M,nt),M.onBeforeRender(k,J,ct,it,nt,Dt),M.modelViewMatrix.multiplyMatrices(ct.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),nt.onBeforeRender(k,J,ct,it,M,Dt),nt.transparent===!0&&nt.side===sn&&nt.forceSinglePass===!1?(nt.side=nn,nt.needsUpdate=!0,k.renderBufferDirect(ct,J,it,nt,M,Dt),nt.side=ci,nt.needsUpdate=!0,k.renderBufferDirect(ct,J,it,nt,M,Dt),nt.side=sn):k.renderBufferDirect(ct,J,it,nt,M,Dt),M.onAfterRender(k,J,ct,it,nt,Dt)}function Vi(M,J,ct){J.isScene!==!0&&(J=Kt);let it=rt.get(M),nt=C.state.lights,Dt=C.state.shadowsArray,Et=nt.state.version,Ft=Ot.getParameters(M,nt.state,Dt,J,ct,C.state.lightProbeGridArray),Xt=Ot.getProgramCacheKey(Ft),Jt=it.programs;it.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?J.environment:null,it.fog=J.fog;let le=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;it.envMap=Ct.get(M.envMap||it.environment,le),it.envMapRotation=it.environment!==null&&M.envMap===null?J.environmentRotation:M.envMapRotation,Jt===void 0&&(M.addEventListener("dispose",dn),Jt=new Map,it.programs=Jt);let de=Jt.get(Xt);if(de!==void 0){if(it.currentProgram===de&&it.lightsStateVersion===Et)return Ps(M,Ft),de}else Ft.uniforms=Ot.getUniforms(M),q!==null&&M.isNodeMaterial&&q.build(M,ct,Ft),M.onBeforeCompile(Ft,k),de=Ot.acquireProgram(Ft,Xt),Jt.set(Xt,de),it.uniforms=Ft.uniforms;let F=it.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(F.clippingPlanes=Ht.uniform),Ps(M,Ft),it.needsLights=Lo(M),it.lightsStateVersion=Et,it.needsLights&&(F.ambientLightColor.value=nt.state.ambient,F.lightProbe.value=nt.state.probe,F.sunLights.value=nt.state.sun,F.sunLightShadows.value=nt.state.sunShadow,F.directionalLights.value=nt.state.directional,F.directionalLightShadows.value=nt.state.directionalShadow,F.spotLights.value=nt.state.spot,F.spotLightShadows.value=nt.state.spotShadow,F.rectAreaLights.value=nt.state.rectArea,F.ltc_1.value=nt.state.rectAreaLTC1,F.ltc_2.value=nt.state.rectAreaLTC2,F.pointLights.value=nt.state.point,F.pointLightShadows.value=nt.state.pointShadow,F.hemisphereLights.value=nt.state.hemi,F.sunShadowMatrix.value=nt.state.sunShadowMatrix,F.sunShadowCascade.value=nt.state.sunShadowCascade,F.directionalShadowMatrix.value=nt.state.directionalShadowMatrix,F.spotLightMatrix.value=nt.state.spotLightMatrix,F.spotLightMap.value=nt.state.spotLightMap,F.pointShadowMatrix.value=nt.state.pointShadowMatrix),it.lightProbeGrid=C.state.lightProbeGridArray.length>0,it.currentProgram=de,it.uniformsList=null,de}function Sr(M){if(M.uniformsList===null){let J=M.currentProgram.getUniforms();M.uniformsList=bs.seqWithValue(J.seq,M.uniforms)}return M.uniformsList}function Ps(M,J){let ct=rt.get(M);ct.outputColorSpace=J.outputColorSpace,ct.batching=J.batching,ct.batchingColor=J.batchingColor,ct.instancing=J.instancing,ct.instancingColor=J.instancingColor,ct.instancingMorph=J.instancingMorph,ct.skinning=J.skinning,ct.morphTargets=J.morphTargets,ct.morphNormals=J.morphNormals,ct.morphColors=J.morphColors,ct.morphTargetsCount=J.morphTargetsCount,ct.numClippingPlanes=J.numClippingPlanes,ct.numIntersection=J.numClipIntersection,ct.vertexAlphas=J.vertexAlphas,ct.vertexTangents=J.vertexTangents,ct.toneMapping=J.toneMapping}function wr(M,J){if(M.length===0)return null;if(M.length===1)return M[0].texture!==null?M[0]:null;b.setFromMatrixPosition(J.matrixWorld);for(let ct=0,it=M.length;ct<it;ct++){let nt=M[ct];if(nt.texture!==null&&nt.boundingBox.containsPoint(b))return nt}return null}function Tr(M,J,ct,it,nt){J.isScene!==!0&&(J=Kt),lt.resetTextureUnits();let Dt=J.fog,Et=it.isMeshStandardMaterial||it.isMeshLambertMaterial||it.isMeshPhongMaterial?J.environment:null,Ft=$===null?k.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:ye.workingColorSpace,Xt=it.isMeshStandardMaterial||it.isMeshLambertMaterial&&!it.envMap||it.isMeshPhongMaterial&&!it.envMap,Jt=Ct.get(it.envMap||Et,Xt),le=it.vertexColors===!0&&!!ct.attributes.color&&ct.attributes.color.itemSize===4,de=!!ct.attributes.tangent&&(!!it.normalMap||it.anisotropy>0),F=!!ct.morphAttributes.position,Z=!!ct.morphAttributes.normal,st=!!ct.morphAttributes.color,dt=In;it.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(dt=k.toneMapping);let _t=ct.morphAttributes.position||ct.morphAttributes.normal||ct.morphAttributes.color,j=_t!==void 0?_t.length:0,at=rt.get(it),zt=C.state.lights;if(xt===!0&&(yt===!0||M!==K)){let ue=M===K&&it.id===W;Ht.setState(it,M,ue)}let bt=!1;it.version===at.__version?(at.needsLights&&at.lightsStateVersion!==zt.state.version||at.outputColorSpace!==Ft||nt.isBatchedMesh&&at.batching===!1||!nt.isBatchedMesh&&at.batching===!0||nt.isBatchedMesh&&at.batchingColor===!0&&nt._colorsTexture===null||nt.isBatchedMesh&&at.batchingColor===!1&&nt._colorsTexture!==null||nt.isInstancedMesh&&at.instancing===!1||!nt.isInstancedMesh&&at.instancing===!0||nt.isSkinnedMesh&&at.skinning===!1||!nt.isSkinnedMesh&&at.skinning===!0||nt.isInstancedMesh&&at.instancingColor===!0&&nt.instanceColor===null||nt.isInstancedMesh&&at.instancingColor===!1&&nt.instanceColor!==null||nt.isInstancedMesh&&at.instancingMorph===!0&&nt.morphTexture===null||nt.isInstancedMesh&&at.instancingMorph===!1&&nt.morphTexture!==null||at.envMap!==Jt||it.fog===!0&&at.fog!==Dt||at.numClippingPlanes!==void 0&&(at.numClippingPlanes!==Ht.numPlanes||at.numIntersection!==Ht.numIntersection)||at.vertexAlphas!==le||at.vertexTangents!==de||at.morphTargets!==F||at.morphNormals!==Z||at.morphColors!==st||at.toneMapping!==dt||at.morphTargetsCount!==j||!!at.lightProbeGrid!=C.state.lightProbeGridArray.length>0)&&(bt=!0):(bt=!0,at.__version=it.version);let Pt=at.currentProgram;bt===!0&&(Pt=Vi(it,J,nt),q&&it.isNodeMaterial&&q.onUpdateProgram(it,Pt,at));let Wt=!1,ee=!1,Qt=!1,It=Pt.getUniforms(),Gt=at.uniforms;if(_.useProgram(Pt.program)&&(Wt=!0,ee=!0,Qt=!0),it.id!==W&&(W=it.id,ee=!0),at.needsLights){let ue=wr(C.state.lightProbeGridArray,nt);at.lightProbeGrid!==ue&&(at.lightProbeGrid=ue,ee=!0)}if(Wt||K!==M){_.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),It.setValue(X,"projectionMatrix",M.projectionMatrix),It.setValue(X,"viewMatrix",M.matrixWorldInverse);let Oe=It.map.cameraPosition;Oe!==void 0&&Oe.setValue(X,Zt.setFromMatrixPosition(M.matrixWorld)),I.logarithmicDepthBuffer&&It.setValue(X,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(it.isMeshPhongMaterial||it.isMeshToonMaterial||it.isMeshLambertMaterial||it.isMeshBasicMaterial||it.isMeshStandardMaterial||it.isShaderMaterial)&&It.setValue(X,"isOrthographic",M.isOrthographicCamera===!0),K!==M&&(K=M,ee=!0,Qt=!0)}if(at.needsLights&&(zt.state.sunShadowMap.length>0&&It.setValue(X,"sunShadowMap",zt.state.sunShadowMap,lt),zt.state.directionalShadowMap.length>0&&It.setValue(X,"directionalShadowMap",zt.state.directionalShadowMap,lt),zt.state.spotShadowMap.length>0&&It.setValue(X,"spotShadowMap",zt.state.spotShadowMap,lt),zt.state.pointShadowMap.length>0&&It.setValue(X,"pointShadowMap",zt.state.pointShadowMap,lt)),nt.isSkinnedMesh){It.setOptional(X,nt,"bindMatrix"),It.setOptional(X,nt,"bindMatrixInverse");let ue=nt.skeleton;ue&&(ue.boneTexture===null&&ue.computeBoneTexture(),It.setValue(X,"boneTexture",ue.boneTexture,lt))}nt.isBatchedMesh&&(It.setOptional(X,nt,"batchingTexture"),It.setValue(X,"batchingTexture",nt._matricesTexture,lt),It.setOptional(X,nt,"batchingIdTexture"),It.setValue(X,"batchingIdTexture",nt._indirectTexture,lt),It.setOptional(X,nt,"batchingColorTexture"),nt._colorsTexture!==null&&It.setValue(X,"batchingColorTexture",nt._colorsTexture,lt));let _e=ct.morphAttributes;if((_e.position!==void 0||_e.normal!==void 0||_e.color!==void 0)&&H.update(nt,ct,Pt),(ee||at.receiveShadow!==nt.receiveShadow)&&(at.receiveShadow=nt.receiveShadow,It.setValue(X,"receiveShadow",nt.receiveShadow)),(it.isMeshStandardMaterial||it.isMeshLambertMaterial||it.isMeshPhongMaterial)&&it.envMap===null&&J.environment!==null&&(Gt.envMapIntensity.value=J.environmentIntensity),Gt.dfgLUT!==void 0&&(Gt.dfgLUT.value=eg()),ee){if(It.setValue(X,"toneMappingExposure",k.toneMappingExposure),at.needsLights&&Ar(Gt,Qt),Dt&&it.fog===!0&&Rt.refreshFogUniforms(Gt,Dt),Rt.refreshMaterialUniforms(Gt,it,L,S,C.state.transmissionRenderTarget[M.id]),at.needsLights&&at.lightProbeGrid){let ue=at.lightProbeGrid;Gt.probesSH.value=ue.texture,Gt.probesMin.value.copy(ue.boundingBox.min),Gt.probesMax.value.copy(ue.boundingBox.max),Gt.probesResolution.value.copy(ue.resolution)}bs.upload(X,Sr(at),Gt,lt)}if(it.isShaderMaterial&&it.uniformsNeedUpdate===!0&&(bs.upload(X,Sr(at),Gt,lt),it.uniformsNeedUpdate=!1),it.isSpriteMaterial&&It.setValue(X,"center",nt.center),It.setValue(X,"modelViewMatrix",nt.modelViewMatrix),It.setValue(X,"normalMatrix",nt.normalMatrix),It.setValue(X,"modelMatrix",nt.matrixWorld),it.uniformsGroups!==void 0){let ue=it.uniformsGroups;for(let Oe=0,ke=ue.length;Oe<ke;Oe++){let Er=ue[Oe];vt.update(Er,Pt),vt.bind(Er,Pt)}}return Pt}function Ar(M,J){M.ambientLightColor.needsUpdate=J,M.lightProbe.needsUpdate=J,M.sunLights.needsUpdate=J,M.sunLightShadows.needsUpdate=J,M.directionalLights.needsUpdate=J,M.directionalLightShadows.needsUpdate=J,M.pointLights.needsUpdate=J,M.pointLightShadows.needsUpdate=J,M.spotLights.needsUpdate=J,M.spotLightShadows.needsUpdate=J,M.rectAreaLights.needsUpdate=J,M.hemisphereLights.needsUpdate=J}function Lo(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return $},this.setRenderTargetTextures=function(M,J,ct){let it=rt.get(M);it.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,it.__autoAllocateDepthBuffer===!1&&(it.__useRenderToTexture=!1),rt.get(M.texture).__webglTexture=J,rt.get(M.depthTexture).__webglTexture=it.__autoAllocateDepthBuffer?void 0:ct,it.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,J){let ct=rt.get(M);ct.__webglFramebuffer=J,ct.__useDefaultFramebuffer=J===void 0},this.setRenderTarget=function(M,J=0,ct=0){$=M,Y=J,U=ct;let it=null,nt=!1,Dt=!1;if(M){let Ft=rt.get(M);if(Ft.__useDefaultFramebuffer!==void 0){_.bindFramebuffer(X.FRAMEBUFFER,Ft.__webglFramebuffer),ot.copy(M.viewport),Mt.copy(M.scissor),St=M.scissorTest,_.viewport(ot),_.scissor(Mt),_.setScissorTest(St),W=-1;return}else if(Ft.__webglFramebuffer===void 0)lt.setupRenderTarget(M);else if(Ft.__hasExternalTextures)lt.rebindTextures(M,rt.get(M.texture).__webglTexture,rt.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let le=M.depthTexture;if(Ft.__boundDepthTexture!==le){if(le!==null&&rt.has(le)&&(M.width!==le.image.width||M.height!==le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");lt.setupDepthRenderbuffer(M)}}let Xt=M.texture;(Xt.isData3DTexture||Xt.isDataArrayTexture||Xt.isCompressedArrayTexture)&&(Dt=!0);let Jt=rt.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Jt[J])?it=Jt[J][ct]:it=Jt[J],nt=!0):M.samples>0&&lt.useMultisampledRTT(M)===!1?it=rt.get(M).__webglMultisampledFramebuffer:Array.isArray(Jt)?it=Jt[ct]:it=Jt,ot.copy(M.viewport),Mt.copy(M.scissor),St=M.scissorTest}else ot.copy(B).multiplyScalar(L).floor(),Mt.copy(ht).multiplyScalar(L).floor(),St=Tt;if(ct!==0&&(it=et),_.bindFramebuffer(X.FRAMEBUFFER,it)&&_.drawBuffers(M,it),_.viewport(ot),_.scissor(Mt),_.setScissorTest(St),nt){let Ft=rt.get(M.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_CUBE_MAP_POSITIVE_X+J,Ft.__webglTexture,ct)}else if(Dt){let Ft=J;for(let Xt=0;Xt<M.textures.length;Xt++){let Jt=rt.get(M.textures[Xt]);X.framebufferTextureLayer(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0+Xt,Jt.__webglTexture,ct,Ft)}}else if(M!==null&&ct!==0){let Ft=rt.get(M.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,Ft.__webglTexture,ct)}W=-1};function Gi(M){let J=rt.get(M);return(J.__readFormat!==M.format||J.__readType!==M.type)&&(J.__readFormat=M.format,J.__readType=M.type,J.__formatReadable=I.textureFormatReadable(M.format),J.__typeReadable=I.textureTypeReadable(M.type)),J}this.readRenderTargetPixels=function(M,J,ct,it,nt,Dt,Et,Ft=0){if(!(M&&M.isWebGLRenderTarget)){se("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Xt=rt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Et!==void 0&&(Xt=Xt[Et]),Xt){_.bindFramebuffer(X.FRAMEBUFFER,Xt);try{let Jt=M.textures[Ft],le=Jt.format,de=Jt.type;M.textures.length>1&&X.readBuffer(X.COLOR_ATTACHMENT0+Ft);let F=Gi(Jt);if(F.__formatReadable===!1){se("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(F.__typeReadable===!1){se("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}J>=0&&J<=M.width-it&&ct>=0&&ct<=M.height-nt&&X.readPixels(J,ct,it,nt,Ut.convert(le),Ut.convert(de),Dt)}finally{let Jt=$!==null?rt.get($).__webglFramebuffer:null;_.bindFramebuffer(X.FRAMEBUFFER,Jt)}}},this.readRenderTargetPixelsAsync=async function(M,J,ct,it,nt,Dt,Et,Ft=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Xt=rt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Et!==void 0&&(Xt=Xt[Et]),Xt)if(J>=0&&J<=M.width-it&&ct>=0&&ct<=M.height-nt){_.bindFramebuffer(X.FRAMEBUFFER,Xt);let Jt=M.textures[Ft],le=Jt.format,de=Jt.type;M.textures.length>1&&X.readBuffer(X.COLOR_ATTACHMENT0+Ft);let F=Gi(Jt);if(F.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(F.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Z=X.createBuffer();X.bindBuffer(X.PIXEL_PACK_BUFFER,Z),X.bufferData(X.PIXEL_PACK_BUFFER,Dt.byteLength,X.STREAM_READ),X.readPixels(J,ct,it,nt,Ut.convert(le),Ut.convert(de),0),X.bindBuffer(X.PIXEL_PACK_BUFFER,null);let st=$!==null?rt.get($).__webglFramebuffer:null;_.bindFramebuffer(X.FRAMEBUFFER,st);let dt=X.fenceSync(X.SYNC_GPU_COMMANDS_COMPLETE,0);return X.flush(),await bh(X,dt,4),X.bindBuffer(X.PIXEL_PACK_BUFFER,Z),X.getBufferSubData(X.PIXEL_PACK_BUFFER,0,Dt),X.bindBuffer(X.PIXEL_PACK_BUFFER,null),X.deleteBuffer(Z),X.deleteSync(dt),Dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,J=null,ct=0){let it=Math.pow(2,-ct),nt=Math.floor(M.image.width*it),Dt=Math.floor(M.image.height*it),Et=J!==null?J.x:0,Ft=J!==null?J.y:0;lt.setTexture2D(M,0),X.copyTexSubImage2D(X.TEXTURE_2D,ct,0,0,Et,Ft,nt,Dt),_.unbindTexture()},this.copyTextureToTexture=function(M,J,ct=null,it=null,nt=0,Dt=0){let Et,Ft,Xt,Jt,le,de,F,Z,st,dt=M.isCompressedTexture?M.mipmaps[Dt]:M.image;if(ct!==null)Et=ct.max.x-ct.min.x,Ft=ct.max.y-ct.min.y,Xt=ct.isBox3?ct.max.z-ct.min.z:1,Jt=ct.min.x,le=ct.min.y,de=ct.isBox3?ct.min.z:0;else{let Gt=Math.pow(2,-nt);Et=Math.floor(dt.width*Gt),Ft=Math.floor(dt.height*Gt),M.isDataArrayTexture?Xt=dt.depth:M.isData3DTexture?Xt=Math.floor(dt.depth*Gt):Xt=1,Jt=0,le=0,de=0}it!==null?(F=it.x,Z=it.y,st=it.z):(F=0,Z=0,st=0);let _t=Ut.convert(J.format),j=Ut.convert(J.type),at;J.isData3DTexture?(lt.setTexture3D(J,0),at=X.TEXTURE_3D):J.isDataArrayTexture||J.isCompressedArrayTexture?(lt.setTexture2DArray(J,0),at=X.TEXTURE_2D_ARRAY):(lt.setTexture2D(J,0),at=X.TEXTURE_2D),_.activeTexture(X.TEXTURE0),_.pixelStorei(X.UNPACK_FLIP_Y_WEBGL,J.flipY),_.pixelStorei(X.UNPACK_PREMULTIPLY_ALPHA_WEBGL,J.premultiplyAlpha),_.pixelStorei(X.UNPACK_ALIGNMENT,J.unpackAlignment);let zt=_.getParameter(X.UNPACK_ROW_LENGTH),bt=_.getParameter(X.UNPACK_IMAGE_HEIGHT),Pt=_.getParameter(X.UNPACK_SKIP_PIXELS),Wt=_.getParameter(X.UNPACK_SKIP_ROWS),ee=_.getParameter(X.UNPACK_SKIP_IMAGES);_.pixelStorei(X.UNPACK_ROW_LENGTH,dt.width),_.pixelStorei(X.UNPACK_IMAGE_HEIGHT,dt.height),_.pixelStorei(X.UNPACK_SKIP_PIXELS,Jt),_.pixelStorei(X.UNPACK_SKIP_ROWS,le),_.pixelStorei(X.UNPACK_SKIP_IMAGES,de);let Qt=M.isDataArrayTexture||M.isData3DTexture,It=J.isDataArrayTexture||J.isData3DTexture;if(M.isDepthTexture){let Gt=rt.get(M),_e=rt.get(J),ue=rt.get(Gt.__renderTarget),Oe=rt.get(_e.__renderTarget);_.bindFramebuffer(X.READ_FRAMEBUFFER,ue.__webglFramebuffer),_.bindFramebuffer(X.DRAW_FRAMEBUFFER,Oe.__webglFramebuffer);for(let ke=0;ke<Xt;ke++)Qt&&(X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,rt.get(M).__webglTexture,nt,de+ke),X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,rt.get(J).__webglTexture,Dt,st+ke)),X.blitFramebuffer(Jt,le,Et,Ft,F,Z,Et,Ft,X.DEPTH_BUFFER_BIT,X.NEAREST);_.bindFramebuffer(X.READ_FRAMEBUFFER,null),_.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else if(nt!==0||M.isRenderTargetTexture||rt.has(M)){let Gt=rt.get(M),_e=rt.get(J);_.bindFramebuffer(X.READ_FRAMEBUFFER,N),_.bindFramebuffer(X.DRAW_FRAMEBUFFER,z);for(let ue=0;ue<Xt;ue++)Qt?X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,Gt.__webglTexture,nt,de+ue):X.framebufferTexture2D(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,Gt.__webglTexture,nt),It?X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,_e.__webglTexture,Dt,st+ue):X.framebufferTexture2D(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,_e.__webglTexture,Dt),nt!==0?X.blitFramebuffer(Jt,le,Et,Ft,F,Z,Et,Ft,X.COLOR_BUFFER_BIT,X.NEAREST):It?X.copyTexSubImage3D(at,Dt,F,Z,st+ue,Jt,le,Et,Ft):X.copyTexSubImage2D(at,Dt,F,Z,Jt,le,Et,Ft);_.bindFramebuffer(X.READ_FRAMEBUFFER,null),_.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else It?M.isDataTexture||M.isData3DTexture?X.texSubImage3D(at,Dt,F,Z,st,Et,Ft,Xt,_t,j,dt.data):J.isCompressedArrayTexture?X.compressedTexSubImage3D(at,Dt,F,Z,st,Et,Ft,Xt,_t,dt.data):X.texSubImage3D(at,Dt,F,Z,st,Et,Ft,Xt,_t,j,dt):M.isDataTexture?X.texSubImage2D(X.TEXTURE_2D,Dt,F,Z,Et,Ft,_t,j,dt.data):M.isCompressedTexture?X.compressedTexSubImage2D(X.TEXTURE_2D,Dt,F,Z,dt.width,dt.height,_t,dt.data):X.texSubImage2D(X.TEXTURE_2D,Dt,F,Z,Et,Ft,_t,j,dt);_.pixelStorei(X.UNPACK_ROW_LENGTH,zt),_.pixelStorei(X.UNPACK_IMAGE_HEIGHT,bt),_.pixelStorei(X.UNPACK_SKIP_PIXELS,Pt),_.pixelStorei(X.UNPACK_SKIP_ROWS,Wt),_.pixelStorei(X.UNPACK_SKIP_IMAGES,ee),Dt===0&&J.generateMipmaps&&X.generateMipmap(at),_.unbindTexture()},this.initRenderTarget=function(M){rt.get(M).__webglFramebuffer===void 0&&lt.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?lt.setTextureCube(M,0):M.isData3DTexture?lt.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?lt.setTexture2DArray(M,0):lt.setTexture2D(M,0),_.unbindTexture()},this.resetState=function(){Y=0,U=0,$=null,_.reset(),kt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return En}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ye._getDrawingBufferColorSpace(t),e.unpackColorSpace=ye._getUnpackColorSpace()}};var me=(n=0,t=0,e=0)=>new tt(n,t,e),rc={},Je={q:1},ws=n=>Je.q===1?n:Math.max(3,Math.round(n*Je.q)),mt=Math.PI,oc=n=>Array.isArray(n)?n:rc[n]??(rc[n]=new re(n).toArray()),lc=(n,t,e)=>(n=oc(n),t=oc(t),[0,1,2].map(i=>n[i]+(t[i]-n[i])*e)),Di=(n,t=0,e=1)=>Math.min(e,Math.max(t,n)),gi=(n,t,e)=>(e=Di((e-n)/(t-n)),e*e*(3-2*e)),ng=(n,t,e,i,s)=>.5*(2*t+(e-n)*s+(2*n-5*t+4*e-i)*s*s+(3*t-n-3*e+i)*s*s*s);function Co(n,t){let e=n.length-1,i=Math.min(e-1,Math.floor(t*e)),s=t*e-i,r=a=>n[Di(a,0,e)];return n[0].map((a,o)=>ng(r(i-1)[o],r(i)[o],r(i+1)[o],r(i+2)[o],s))}var au=n=>n.reduce((t,e,i)=>{let s=n[(i+1)%n.length];return t+e[0]*s[1]-s[0]*e[1]},0)/2,ac=n=>au(n)<0?[...n].reverse():n,mi=(n,t)=>n.map((e,i)=>{let s=n.length,r=n[(i-1+s)%s],a=n[(i+1)%s],o=(g,y)=>{let m=y[1]-g[1],f=-(y[0]-g[0]),A=Math.hypot(m,f)||1;return[m/A,f/A]},c=o(r,e),l=o(e,a),u=c[0]+l[0],d=c[1]+l[1],h=Math.hypot(u,d)||1;u/=h,d/=h;let p=t/Math.max(.45,u*c[0]+d*c[1]);return[e[0]+u*p,e[1]+d*p]}),ou=(n,t,e=0,i=0)=>[[e-n/2,i],[e+n/2,i],[e+n/2,i+t],[e-n/2,i+t]],He=(n,t,e,i=0,s=0,r=4)=>{let a=[];return[[n/2-e,t-e,0],[-n/2+e,t-e,1],[-n/2+e,e,2],[n/2-e,e,3]].forEach(([o,c,l])=>{for(let u=0;u<=r;u++){let d=(l+u/r)*mt/2;a.push([i+o+Math.cos(d)*e,s+c+Math.sin(d)*e])}}),a},$e=(n,t=0,e=0,i=20)=>(i=ws(i),1&&Array.from({length:i},(s,r)=>[t+Math.cos(r/i*2*mt)*n,e+Math.sin(r/i*2*mt)*n])),Ui=(n,t,e=0,i=0,s=9)=>{s=ws(s);let r=n/2,a=[[e-r,i],[e+r,i]];for(let o=0;o<=s;o++){let c=o/s*mt;a.push([e+Math.cos(c)*r,i+t-r+Math.sin(c)*r])}return a},Ni=class{constructor(){this.p=[],this.n=[],this.c=[],this.l=[],this.i=[],this.m=new xe,this.stack=[],this.k=0,this.g=0,this.r=0,this.part=0,this.q=[],this.shin=0}push(t=0,e=0,i=0,s=0,r=0,a=0,o=1){this.stack.push(this.m.clone());let c=new xe().makeRotationY(s);return r&&c.multiply(new xe().makeRotationX(r)),a&&c.multiply(new xe().makeRotationZ(a)),c.scale(Array.isArray(o)?me(...o):me(o,o,o)).setPosition(t,e,i),this.m.multiply(c),this}pop(){return this.m=this.stack.pop(),this}in(t,e){return this.push(...t),e(),this.pop()}as(t,e,i=0){let s=this.k,r=this.g;return this.k=t,this.g=i,e(),this.k=s,this.g=r,this}v(t,e,i){t.applyMatrix4(this.m),e.transformDirection(this.m),this.p.push(t.x,t.y,t.z),this.n.push(e.x,e.y,e.z),i=oc(i);let s=r=>Math.round(255*(r<=.0031308?12.92*r:1.055*Math.pow(r,1/2.4)-.055));return this.c.push(s(i[0]),s(i[1]),s(i[2]),this.k),this.l.push(0,Math.round(this.g*255),Math.round(this.r*255),this.shin?255:0),this.q.push(this.part),this.p.length/3-1}tri(...t){this.i.push(...t)}grid(t,e,i,s,{wrap:r=!0,flip:a=!1}={}){let o=[],c=typeof s=="function"?s:()=>s,l=t+1;for(let h=0;h<=e;h++)for(let p=0;p<=t;p++)o.push(me(...i(p/t,h/e)));let u=o.map((h,p)=>{let g=p%l,y=p/l|0,m=r?g?g-1:t-1:Math.max(0,g-1),f=r?g<t?g+1:1:Math.min(t,g+1),A=o[y*l+f].clone().sub(o[y*l+m]),x=o[Math.min(e,y+1)*l+g].clone().sub(o[Math.max(0,y-1)*l+g]),b=A.cross(x);return b.lengthSq()<1e-14?null:b.normalize()});for(let h=0;h<u.length;h++)if(!u[h]){let p=h/l|0,g=p?p-1:p+1,y=me();for(let m=0;m<t;m++)u[g*l+m]&&y.add(u[g*l+m]);u[h]=y.normalize()}let d=o.map((h,p)=>this.v(h,a?u[p].negate():u[p],c(p%l/t,(p/l|0)/e)))[0];for(let h=0;h<e;h++)for(let p=0;p<t;p++){let g=d+h*l+p,y=g+1,m=g+l,f=m+1;a?this.tri(g,m,y,y,m,f):this.tri(g,y,m,y,f,m)}return this}ball(t,e,i,s,r,a=10,o=7,c){a=ws(a),o=ws(o);let[l,u,d]=Array.isArray(s)?s:[s,s,s];return this.grid(a,o,(h,p)=>{let g=h*mt*2,y=(p-.5)*mt,m=c?c(g,y):1;return[t+Math.sin(g)*Math.cos(y)*l*m,e+Math.sin(y)*u*m,i+Math.cos(g)*Math.cos(y)*d*m]},r)}tube(t,e,i,{seg:s=7,n:r=(t.length-1)*4,cap:a=[1,1],cp:o=2,rt:c}={}){s=ws(s),Je.q>1&&(r>1&&(r=Math.round(r*1.5)),o=3),e=(Array.isArray(e)?e:[e,e]).map(y=>Array.isArray(y)?y:[y,y]);let l=me(...t.at(-1)).sub(me(...t[0])),u=c?me(...c):Math.abs(l.x)<.75*l.length()?me(1,0,0):me(0,0,1),d=[],h=[];for(let y=0;y<=r;y++)d.push(me(...Co(t,y/r)));for(let y=0;y<=r;y++)h.push(d[Math.min(r,y+1)].clone().sub(d[Math.max(0,y-1)]).normalize());let p=[];for(let y=0;y<=r;y++){u=u.clone().addScaledVector(h[y],-u.dot(h[y])).normalize();let m=h[y].clone().cross(u),[f,A]=Co(e,y/r),x={o:d[y],r:u,b:m,rx:f,rz:A},b=(E,C)=>{let V=C/o*mt/2,v=Math.min(f,A);p.push({...x,o:d[y].clone().addScaledVector(h[y],E*Math.sin(V)*v),rx:f*Math.cos(V),rz:A*Math.cos(V)})};if(!y&&a[0])for(let E=o;E>0;E--)b(-1,E);if(p.push(x),y===r&&a[1])for(let E=1;E<=o;E++)b(1,E)}let g=p.length-1;return this.grid(s,g,(y,m)=>{let f=p[Math.round(m*g)],A=y*mt*2,x=f.o.clone().addScaledVector(f.r,Math.cos(A)*f.rx).addScaledVector(f.b,Math.sin(A)*f.rz);return[x.x,x.y,x.z]},i)}box(t,e,i,s,r=0,a=0,o=0,{r:c=.06,k:l=c>.012?Je.q>1?3:1:0,ry:u=0,rx:d=0,rz:h=0}={}){let p=[t/2,e/2,i/2];c=Math.min(c,...p),this.push(r,a,o,u,d,h);let g=y=>{if(!l)return[-p[y],p[y]];let m=[],f=A=>l===1?A:1-Math.cos(A/l*mt/2);for(let A=0;A<=l;A++)m.push(-p[y]+c*f(A));for(let A=l;A>=0;A--)m.push(p[y]-c*f(A));return m};for(let[y,m,f]of[[0,1,2],[1,2,0],[2,0,1]])for(let A of[1,-1]){let x=g(y),b=g(m),E=x.length,C=-1;for(let V of b)for(let v of x){let P=[0,0,0];P[y]=v,P[m]=V,P[f]=A*p[f];let k=P.map((et,N)=>Di(et,c-p[N],p[N]-c)),G=l?me(...P).sub(me(...k)).normalize():me(...P.map((et,N)=>N===f?A:0)),q=this.v(l?me(...k).addScaledVector(G,c):me(...P),G,s);C<0&&(C=q)}for(let V=0;V<b.length-1;V++)for(let v=0;v<E-1;v++){let P=C+V*E+v,k=P+1,G=P+E,q=G+1;A>0?this.tri(P,k,G,k,q,G):this.tri(P,G,k,k,G,q)}}return this.pop()}turn(t,e,i=0,s=0,r=0,{seg:a=16,a0:o=0,a1:c=2*mt}={}){a>4&&(a=ws(a));let l=t.slice(1).map((u,d)=>{let h=t[d],p=Math.hypot(u[0]-h[0],u[1]-h[1])||1;return[(u[1]-h[1])/p,-(u[0]-h[0])/p]});return l.forEach((u,d)=>{let h=typeof e=="function"?e(d):e,p=m=>{let f=l[m];if(!f||u[0]*f[0]+u[1]*f[1]<.6)return u;let A=u[0]+f[0],x=u[1]+f[1],b=Math.hypot(A,x);return[A/b,x/b]},g=[[t[d],p(d-1)],[t[d+1],p(d+1)]],y=-1;for(let[m,f]of g)for(let A=0;A<=a;A++){let x=o+A/a*(c-o),b=this.v(me(i+Math.sin(x)*m[0],s+m[1],r+Math.cos(x)*m[0]),me(Math.sin(x)*f[0],f[1],Math.cos(x)*f[0]),h);y<0&&(y=b)}for(let m=0;m<a;m++){let f=y+m,A=f+1,x=f+a+1;t[d][0]>1e-6&&this.tri(f,A,x),t[d+1][0]>1e-6&&this.tri(A,x+1,x)}}),this}drum(t,e,i,s=0,r=0,a=0,{b:o=Math.min(.06,e/2.2,t/2),seg:c=16,r2:l=t}={}){return this.turn([[t,0],[l,e-o],[l-o*.3,e-o*.3],[l-o,e],[0,e]],i,s,r,a,{seg:c})}plate(t,e,i,s,r=0,a=0,o=0,{b:c=Math.min(.03,i/2),side:l,ry:u=0,rx:d=0,rz:h=0,back:p=!1}={}){t=ac(t);let g=(e||[]).map(E=>[...ac(E)].reverse()),y=E=>E.map(C=>new pe(...C));this.push(r,a,o,u,d,h);let m=c?mi(t,-c):t,f=g.map(E=>c?mi(E,-c):E),A=ds.triangulateShape(y(m),f.map(y)),x=[m,...f].flat(),b=x.map(E=>this.v(me(E[0],E[1],i/2),me(0,0,1),s));for(let E of A)this.tri(b[E[0]],b[E[1]],b[E[2]]);if(p){let E=x.map(C=>this.v(me(C[0],C[1],-i/2),me(0,0,-1),l||s));for(let C of A)this.tri(E[C[0]],E[C[2]],E[C[1]])}return i>0&&[t,...g].forEach((E,C)=>{let V=[m,...f][C],v=E.length;for(let P=0;P<v;P++){let k=(P+1)%v,G=E[P],q=E[k],et=q[0]-G[0],N=q[1]-G[1],z=Math.hypot(et,N);if(z<1e-5)continue;let Y=N/z,U=-et/z,$=()=>me(Y,U,0),W=()=>me(Y*.7,U*.7,.7),K=[this.v(me(G[0],G[1],i/2-c),$(),l||s),this.v(me(G[0],G[1],-i/2),$(),l||s),this.v(me(q[0],q[1],-i/2),$(),l||s),this.v(me(q[0],q[1],i/2-c),$(),l||s)];if(this.tri(K[0],K[1],K[2],K[0],K[2],K[3]),c){let ot=V[P],Mt=V[k],St=[this.v(me(G[0],G[1],i/2-c),W(),s),this.v(me(q[0],q[1],i/2-c),W(),s),this.v(me(Mt[0],Mt[1],i/2),W(),s),this.v(me(ot[0],ot[1],i/2),W(),s)];this.tri(St[0],St[1],St[2],St[0],St[2],St[3])}}}),this.pop()}land(t,e,i,s,r,{b:a=.14,cell:o=.6,k:c=3,sk:l=0}={}){t=ac(t.map(([k,G])=>[k,-G]));let u=mi(t,-a),d=()=>me(0,1,0),h=(k,G,q,et)=>{let N=[];for(let z=0;z<k.length;z++){let Y=k[z],U=k[(z+1)%k.length],$=(Y[G]-q)*et>=0,W=(U[G]-q)*et>=0;if($&&N.push(Y),$!==W){let K=(q-Y[G])/(U[G]-Y[G]),ot=[Y[0]+(U[0]-Y[0])*K,Y[1]+(U[1]-Y[1])*K];ot[G]=q,N.push(ot)}}return N},p=u.map(k=>k[0]),g=u.map(k=>k[1]),y=Math.floor(Math.min(...p)/o),m=Math.ceil(Math.max(...p)/o),f=Math.floor(Math.min(...g)/o),A=Math.ceil(Math.max(...g)/o),x=this.k,b=new Map;this.k=c;let E=k=>{let G=k[0].toFixed(3)+","+k[1].toFixed(3),q=b.get(G);return q===void 0&&(q=this.v(me(k[0],i,-k[1]),d(),s),b.set(G,q)),q};for(let k=y;k<m;k++){let G=h(h(u,0,k*o,1),0,(k+1)*o,-1);if(!(G.length<3))for(let q=f;q<A;q++){let et=h(h(G,1,q*o,1),1,(q+1)*o,-1).filter((z,Y,U)=>{let $=U[(Y+1)%U.length];return Math.hypot(z[0]-$[0],z[1]-$[1])>1e-5});if(et.length<3||Math.abs(au(et))<1e-6)continue;let N=et.map(E);for(let z of ds.triangulateShape(et.map(Y=>new pe(...Y)),[])){let[Y,U,$]=z.map(K=>et[K]),W=(U[0]-Y[0])*($[1]-Y[1])-($[0]-Y[0])*(U[1]-Y[1]);Math.abs(W)<1e-9||(W>0?this.tri(N[z[0]],N[z[1]],N[z[2]]):this.tri(N[z[0]],N[z[2]],N[z[1]]))}}}let C=mi(t,-a*.3),V=[[t,e,0],[t,i-a,.15],[C,i-a*.3,.7],[u,i,1]],v=t.length,P=[];V.forEach(([k,G,q],et)=>{this.k=et>1?c:l,k.forEach((N,z)=>{let Y=t[(z-1+v)%v],U=t[(z+1)%v],$=U[1]-Y[1],W=-(U[0]-Y[0]),K=Math.hypot($,W)||1,ot=Math.sqrt(1-q*q);P.push(this.v(me(N[0],G,-N[1]),me($/K*ot,q,-W/K*ot),et>1?s:r))})});for(let k=0;k<3;k++)for(let G=0;G<v;G++){let q=(G+1)%v,et=P[k*v+G],N=P[k*v+q],z=P[(k+1)*v+G],Y=P[(k+1)*v+q];this.tri(et,N,z,N,Y,z)}return this.k=x,this}ribbon(t,e,i,s,r,{h:a=.1,k:o=4,closed:c=!1}={}){let l=[[-i/2,-a],[-i/2,-.03],[-i/2+.04,0],[-i/6,0],[i/6,0],[i/2-.04,0],[i/2,-.03],[i/2,-a]],u=this.k,d=p=>{let g=p/e,y=t(c?g%1:g),m=t(c?(g+.998)%1:Math.max(0,g-.004)),f=t(c?(g+.002)%1:Math.min(1,g+.004)),A=Math.hypot(f[0]-m[0],f[2]-m[2])||1;return[y,(f[2]-m[2])/A,-(f[0]-m[0])/A]},h=Array.from({length:e+1},(p,g)=>d(g));for(let[p,g,y]of[[0,2,1],[2,5,0],[5,7,1]]){this.k=y?0:o;let m=g-p,f=-1;for(let[A,x,b]of h)for(let E=p;E<=g;E++){let[C,V]=l[E],v=y?me(x*Math.sign(C),.35,b*Math.sign(C)).normalize():me(0,1,0),P=this.v(me(A[0]+x*C,A[1]+V,A[2]+b*C),v,y?r:s);f<0&&(f=P)}for(let A=0;A<e;A++)for(let x=0;x<m;x++){let b=f+A*(m+1)+x;this.tri(b,b+m+1,b+1,b+1,b+m+1,b+m+2)}}return this.k=u,this}build(){let t=new ze,e=this.p.length/3;t.setAttribute("position",new Ae(new Float32Array(this.p),3));let i=new Int8Array(e*4);for(let s=0;s<e;s++)for(let r=0;r<3;r++)i[s*4+r]=Math.round(this.n[s*3+r]*127);return t.setAttribute("normal",new Ae(i,4,!0)),t.setAttribute("aC",new Ae(new Uint8Array(this.c),4)),t.setAttribute("aL",new Ae(new Uint8Array(this.l),4,!0)),t.setAttribute("aP",new Ae(new Uint8Array(this.q),1)),t.setIndex(new Ae(new Uint32Array(this.i),1)),t}};var _r=9,bn=()=>{_r=_r+1831565813|0;let n=Math.imul(_r^_r>>>15,1|_r);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296},Ts=n=>n[Math.floor(bn()*n.length)],Fi=(n,t)=>n+(t-n)*bn(),ce={win:1,lamp:2,grass:3,pave:4,fall:5,flag:6,leaf:7,screen:8,tar:9,beat:10,view:11},w={white:"#fffaf2",cream:"#ffeccd",sand:"#ffdfa6",blue:"#1f35e0",sky:"#6cc3f7",navy:"#1b2360",lime:"#c9f04d",coral:"#ff6b4f",red:"#f0412f",yellow:"#ffc531",orange:"#ff9a3c",pink:"#ff7fa8",plum:"#8a5cf0",teal:"#12a594",mint:"#8fe0c0",green:"#43b75f",leaf2:"#6fd06a",leaf3:"#2f9e58",brown:"#a9663c",dark:"#6e3f2a",steel:"#c9d2e4",glass:"#8ed2ff",ink:"#10131f"},hc=1.75,uc=9,qt=.52,Ke=1.2,cc=1.5,Ro=8,xr=7.5,_i=.15,ig=n=>[9.15*(1+.022*Math.sin(3*n+.6)+.014*Math.sin(5*n+2)),8.95*(1+.02*Math.sin(3*n+.6)+.016*Math.sin(4*n+1))],Mn=n=>1.75+.42*Math.sin(n*.55+.7),As=.8,en=[6.7,9.25,1.95],kn=n=>{let t=n*2*mt,e=Math.sin(t)*Ro,i=_i+Math.cos(t)*xr,s=Math.abs(i-Mn(e));return[e,qt+.05+.3*gi(1.9,.3,s),i]};var Ce={clinic:{at:[-.25,cc,-3.35],ry:0,top:7,r:3.7,cy:2.9,pitch:.3},syllabus:{at:[-4.75,Ke,-3.75],ry:.16,top:3.95,r:2.45,cy:1.55,pitch:.46},certificate:{at:[4.3,Ke,-3.7],ry:-.16,top:4.5,r:2.6,cy:1.75,pitch:.3},doctors:{at:[-5.1,qt,-.55],ry:.14,top:3.35,r:2,cy:1.4,pitch:.3},parents:{at:[4.75,qt,-.35],ry:-.1,top:3.15,r:2.1,cy:1.05,pitch:.42},fees:{at:[-4.7,qt,4.75],ry:.12,top:3.3,r:1.95,cy:1.3,pitch:.32},questions:{at:[-1.55,qt,4.55],ry:0,top:3.35,r:1.8,cy:1.45,pitch:.28},free:{at:[1.55,qt,4.85],ry:-.06,top:2.75,r:2,cy:1.05,pitch:.34},contact:{at:[4.75,qt,4.45],ry:-.16,top:2.75,r:1.55,cy:1.15,pitch:.26},week:{at:[-2.75,qt,6.02],ry:-.16,top:2,r:2.1,cy:.85,pitch:.34},online:{at:[6.7,.42,9.15],ry:-.12,top:3.05,r:2,cy:1.15,pitch:.3}};function sg(n){let t=[],e=[],i=[],s=[[0,0,0,0]],r=(N,z,Y)=>{let U=n.m.elements;return[U[0]*N+U[4]*z+U[8]*Y+U[12],U[1]*N+U[5]*z+U[9]*Y+U[13],U[2]*N+U[6]*z+U[10]*Y+U[14]]},a=(N,z,Y,U,$,W)=>{let K=n.part;K||(s.push([...r(N,z,Y),U,W]),n.part=s.length-1),$(),n.part=K},o=(N,z,Y,U=1.5,$=1,W=.9)=>t.push([...r(N,z,Y),U,$,W,n.part]),c=(N,z,Y,U={},$=0)=>{let W=r(N,$,z),K=n.m.elements;e.push({p:W,ry:Y+Math.atan2(K[8],K[10]),...U})},l=(N,z,Y=1)=>{n.r=bn(),n.as(N,z,Y)},u=(N,z,Y,U,$,W=w.white,{kind:K="arch",glass:ot=w.glass,on:Mt=bn()<.8?1:0,bar:St=1,sill:ne=0,d:R=.1}={})=>n.in([N,z,Y],()=>{let T=K==="arch"?Ui(U,$,0,0,7):K==="circle"?$e(U/2,0,$/2,14):He(U,$,.05,0,0,2),S=Math.min(.075,U*.17);n.plate(mi((T[0][0]<0&&K==="arch",T),S),[T],R,W,0,0,R/2-.01,{b:.018}),l(ce.win,()=>n.plate(T,null,0,ot,0,0,.02,{b:0}),Mt),St&&(n.box(.03,$*.94,.03,W,0,$/2,.035,{r:0}),$>U*1.15&&n.box(U*.92,.03,.03,W,0,$*.5,.035,{r:0})),ne&&n.box(U+S*2.6,.06,.13,W,0,-S,.07,{r:.02})}),d=(N,z,Y,U,$,W,K=w.white)=>n.in([N,z,Y],()=>{let ot=Ui(U,$,0,0,8);n.plate(mi(ot,.085).map(([Mt,St])=>[Mt,St<=.001?-.12:St]),[ot.map(([Mt,St])=>[Mt,Math.max(-.03,St)])],.16,K,0,0,.06,{b:.02}),n.plate(ot,null,.05,W,0,0,0,{b:.012}),n.ball(U*.26,$*.42,.05,.03,w.yellow,6,4),n.box(U+.34,.07,.3,K,0,.02,.2,{r:.025})}),h=(N,z,Y,U,$,W,K=w.white,ot=Math.max(4,Math.round(U/.24)))=>n.in([N,z,Y],()=>{let Mt=U/ot;for(let St=0;St<ot;St++){let ne=St%2?K:W,R=(St-(ot-1)/2)*Mt;n.in([R,0,0],()=>{n.box(Mt*1,.055,Math.hypot($,.26),ne,0,-.13,$/2,{r:0,rx:Math.atan2(.26,$)}),n.turn([[0,-.001],[Mt/2,0],[Mt/2,.06]].map(([T,S])=>[T,S]),ne,0,-.29,$-.015,{seg:6}),n.box(Mt,.09,.05,ne,0,-.27,$,{r:0})})}}),p=(N,z,Y,U,$=Ts([w.green,w.leaf2,w.leaf3]))=>n.as(ce.leaf,()=>n.ball(N,z+U*.5,Y,[U,U*.82,U],$,8,5)),g=(N,z,Y,U=1,$=0)=>a(N,z,Y,.55*U,()=>n.in([N,z,Y,bn()*6,0,0,U],()=>{let W=[[w.leaf3,w.green,w.leaf2],["#ff8fb0","#ffa9c2","#f7749c"],["#ff9f3e","#ffb84f","#f5823a"]][$];n.tube([[0,0,0],[.02,.42,0],[0,.8,0]],[.11,.08,.07],w.dark,{seg:6,n:3,cap:[0,0]}),n.as(ce.leaf,()=>{for(let[K,ot,Mt,St,ne]of[[0,1.12,0,.46,0],[.28,.88,.12,.31,1],[-.27,.92,-.08,.32,1],[.02,.86,-.28,.28,0],[-.04,1.42,.05,.3,2],[-.06,.9,.27,.28,2]])n.ball(K,ot,Mt,[St,St*.88,St],W[ne],9,6)})})),y=(N,z,Y,U=1)=>a(N,z,Y,.5*U,()=>n.in([N,z,Y,bn()*6,0,0,U],()=>{n.tube([[0,0,0],[.1,.8,0],[.02,1.6,.08]],[.09,.07,.055],w.brown,{seg:6,n:6}),n.as(ce.leaf,()=>{for(let $=0;$<7;$++){let W=$/7*2*mt,K=.72;n.tube([[.02,1.6,.08],[.02+Math.sin(W)*K*.55,1.86,.08+Math.cos(W)*K*.55],[.02+Math.sin(W)*K,1.48,.08+Math.cos(W)*K]],[[.04,.03],[.13,.035],[.01,.01]],$%2?w.green:w.leaf3,{seg:5,n:5,cp:1})}})})),m=(N,z,Y,U=1)=>a(N,z,Y,.12,()=>n.in([N,z,Y,0,0,0,U],()=>{n.turn([[.09,0],[.09,.05],[.035,.12],[.028,.95],[.07,.98]],w.navy,0,0,0,{seg:7}),l(ce.lamp,()=>n.ball(0,1.08,0,.125,"#fff3d2",8,6)),n.turn([[.13,0],[.03,.09],[0,.1]],w.navy,0,1.15,0,{seg:7}),o(0,1.08,0,1.6,1,1.5)})),f=(N,z,Y,U=.75,$=w.orange)=>n.in([N,0,z,Y],()=>{n.box(U,.06,.24,$,0,.24,0,{r:.02}),n.box(U,.2,.05,$,0,.41,-.11,{r:.02});for(let W of[-1,1])n.box(.06,.24,.2,w.navy,W*U*.38,.12,0,{r:0})}),A=(N,z,Y,U=1,$=w.coral)=>n.in([N,z,Y,0,0,0,U],()=>{n.turn([[.1,0],[.15,.2],[.17,.2],[.17,.25],[0,.25]],$,0,0,0,{seg:8}),p(0,.24,0,.18)}),x=(N,z,Y,U,$,W=.8)=>n.in([N,z,Y,0,0,0,U],()=>{n.turn([[.028,0],[.02,W]],w.white,0,0,0,{seg:5}),n.ball(0,W+.02,0,.045,w.yellow,6,4),n.as(ce.flag,()=>{for(let K of[0,1])n.grid(8,2,(ot,Mt)=>[.02+ot*.52,W-.02-Mt*.3*(1-.12*ot),0],$,{wrap:!1,flip:!!K})})}),b=(N,z,Y,U,$=.012,W=.55)=>i.push([...r(N,$,z),Y,U,W,Math.atan2(n.m.elements[8],n.m.elements[10]),n.part]),E=(N=1,z=11)=>{let Y=[];for(let U=0;U<z*2;U++){let $=U/(z*2)*2*mt,W=16*Math.pow(Math.sin($),3),K=13*Math.cos($)-5*Math.cos(2*$)-2*Math.cos(3*$)-Math.cos(4*$);Y.push([-W/17*N,(K+1.5)/17*N])}return Y},C=(N,z)=>[[z,-N],[z,-z],[N,-z],[N,z],[z,z],[z,N],[-z,N],[-z,z],[-N,z],[-N,-z],[-z,-z],[-z,-N]];return{bubble:(N,z,Y,U,$=w.white,W="dots",{ry:K=0,left:ot=1,ink:Mt=w.blue}={})=>n.in([N,z,Y,K,0,0,U],()=>{let St=He(1.1,.74,.24,0,0,6);if(n.plate(St,null,.2,$,0,0,0,{b:.06,back:!0}),n.plate([[-.13,.05],[.13,.05],[-ot*.2,-.26]],null,.16,$,-ot*.22,0,0,{b:.03,back:!0}),W==="dots")for(let ne=-1;ne<2;ne++)n.ball(ne*.25,.37,.1,[.085,.085,.05],Mt,10,7);else if(W==="heart")n.plate(E(.27),null,.08,Mt,0,.37,.12,{b:.02});else if(W==="q")n.tube([[-.12,.49,.13],[-.07,.6,.13],[.07,.6,.13],[.12,.49,.13],[.02,.38,.13],[0,.29,.13]],.045,Mt,{seg:7,n:18}),n.ball(0,.17,.13,.055,Mt,8,6);else for(let ne=0;ne<3;ne++)n.box([.7,.55,.62][ne],.07,.05,Mt,[0,-.075,-.04][ne],.52-ne*.16,.11,{r:.02})}),lamps:t,spots:e,blob:i,objs:s,w3:r,obj:a,lamp:o,person:c,glow:l,win:u,door:d,awn:h,bush:p,tree:g,palm:y,post:m,bench:f,pot:A,flag:x,contact:b,heartP:E,plusP:C,sign:(N,z,Y,U,$=w.blue,W=w.white,{ry:K=0,rx:ot=0,back:Mt=!1}={})=>n.in([N,z,Y,K,ot],()=>{n.plate($e(U,0,0,30),null,.14*U+.05,w.white,0,0,0,{b:.03,back:!0}),n.plate($e(U*.88,0,0,28),null,.03,$,0,0,.07*U+.03,{b:.01}),l(ce.lamp,()=>n.plate(E(U*.6),[C(U*.27,U*.095).map(([St,ne])=>[St,ne+U*.02])],.05,W,0,-U*.02,.07*U+.06,{b:.012}),.25),Mt&&(n.plate($e(U*.88,0,0,28),null,.03,$,0,0,-.07*U-.03,{b:.01,ry:mt}),n.in([0,0,0,mt],()=>l(ce.lamp,()=>n.plate(E(U*.6),[C(U*.27,U*.095)],.05,W,0,-U*.02,.07*U+.06,{b:.012}),.25)))}),plus:(N,z,Y,U,$,W=.08,K=0)=>n.in([N,z,Y,K],()=>n.plate(C(U,U*.36),null,W,$,0,0,0,{b:.02,back:!0})),bed:(N,z,Y,U,$=1,W=w.sky)=>n.in([N,z,Y,U,0,0,$],()=>{n.box(.5,.07,1.02,w.white,0,.2,0,{r:.03});for(let[K,ot]of[[-1,-1],[1,-1],[-1,1],[1,1]])n.tube([[K*.2,.2,ot*.44],[K*.2,.02,ot*.44]],.022,w.steel,{seg:5,n:1});n.box(.46,.1,.96,"#ffffff",0,.28,0,{r:.045}),n.box(.5,.09,.56,W,0,.31,.2,{r:.045}),n.in([0,.36,-.36,0,.5],()=>n.box(.36,.09,.24,"#ffffff",0,0,0,{r:.045})),n.box(.5,.4,.05,w.white,0,.34,-.52,{r:.025}),n.box(.5,.22,.05,w.white,0,.26,.52,{r:.025})}),chair:(N,z,Y,U,$=w.teal,W=1)=>n.in([N,z,Y,U,0,0,W],()=>{n.box(.34,.08,.32,$,0,.155,0,{r:.035}),n.box(.34,.34,.08,$,0,.36,-.15,{r:.035});for(let[K,ot]of[[-1,-1],[1,-1],[-1,1],[1,1]])n.tube([[K*.12,.12,ot*.11],[K*.14,0,ot*.13]],.018,w.brown,{seg:5,n:1,cap:[0,0]})}),wheelchair:(N,z,Y,U,$=1)=>n.in([N,z,Y,U,0,0,$],()=>{n.box(.36,.05,.34,w.navy,0,.165,0,{r:.02}),n.box(.36,.34,.045,w.navy,0,.36,-.18,{r:.02});for(let W of[-1,1])n.in([W*.235,.19,-.06,mt/2],()=>{n.tube(Array.from({length:13},(K,ot)=>[Math.cos(ot*mt/6)*.18,Math.sin(ot*mt/6)*.18,0]),.02,w.ink,{seg:5,n:18,cap:[0,0]});for(let K=0;K<3;K++)n.box(.34,.012,.012,w.steel,0,0,0,{r:0,rz:K*mt/3})}),n.in([W*.17,.05,.2,0,0,mt/2],()=>n.drum(.05,.03,w.ink,0,-.015,0,{seg:8})),n.tube([[W*.2,.3,-.17],[W*.2,.3,.1],[W*.18,.16,.16],[W*.14,.05,.28]],.016,w.steel,{seg:5,n:6}),n.tube([[W*.17,.5,-.19],[W*.17,.54,-.27]],.018,w.ink,{seg:5,n:1});n.box(.26,.02,.1,w.steel,0,.045,.3,{r:0})}),ambulance:(N,z,Y,U,$=1)=>n.in([N,z,Y,U,0,0,$],()=>{let W="#fffdf8";n.box(.8,.8,1.24,W,0,.62,-.26,{r:.1}),n.box(.78,.5,.66,W,0,.45,.56,{r:.12}),n.in([0,.72,.62,0,-.52],()=>l(ce.win,()=>n.box(.66,.38,.05,w.glass,0,0,0,{r:.03}),.4));for(let K of[-1,1]){n.box(.02,.13,1.5,w.blue,K*.402,.44,.08,{r:0}),n.box(.02,.05,1.5,w.lime,K*.402,.345,.08,{r:0}),l(ce.win,()=>n.box(.02,.24,.32,w.glass,K*.392,.63,.52,{r:0}),.4),n.in([K*.405,.82,-.28,K*mt/2],()=>{n.plate($e(.2,0,0,20),null,.03,w.blue,0,0,0,{b:0}),n.plate(E(.145),[C(.062,.022)],.03,W,0,-.005,.015,{b:0})});for(let ot of[-.52,.52])n.in([K*.36,.19,ot,0,0,mt/2],()=>{n.drum(.19,.14,w.ink,0,-.07,0,{seg:14,b:.03}),n.drum(.1,.16,w.steel,0,-.08,0,{seg:12,b:.02})});l(ce.lamp,()=>n.ball(K*.26,.42,.89,[.075,.075,.03],"#fff3c4",7,5),.6)}n.box(.62,.1,.05,w.steel,0,.26,.9,{r:.02}),l(ce.lamp,()=>n.box(.52,.1,.16,"#5fb4ff",0,1.07,.16,{r:.04}),.8),n.box(.7,.66,.03,"#eef1fa",0,.62,-.885,{r:.01}),n.box(.02,.64,.04,w.steel,0,.62,-.89,{r:0}),n.in([0,1.025,-.32,0,-mt/2],()=>n.plate(C(.24,.085),null,.02,w.blue,0,0,.005,{b:0})),o(0,.4,1.15,1.4,.8,.8)}),rnd:bn,pick:Ts,rr:Fi}}function*lu(n,t,e){let i=sg(n),{lamps:s,spots:r,blob:a,objs:o,obj:c,lamp:l,person:u,glow:d,win:h,door:p,awn:g,bush:y,tree:m,palm:f,post:A,bench:x,pot:b,flag:E,contact:C,heartP:V,plusP:v,sign:P,plus:k,bed:G,chair:q,wheelchair:et,ambulance:N}=i;yield;let z=(R=0,T=96)=>Array.from({length:T},(S,L)=>{let D=L/T*2*mt,[O,B]=ig(D);return[Math.cos(D)*(O-R),Math.sin(D)*(B-R)]}),Y=(R,T,S)=>{let L=z(T,160),D=L.filter(([yt,At])=>R*(At-Mn(yt))>As+S),O=D.findIndex((yt,At)=>{let Zt=D[(At-1+D.length)%D.length];return Math.hypot(yt[0]-Zt[0],yt[1]-Zt[1])>1.2}),B=[...D.slice(O),...D.slice(0,O)],ht=B.at(-1)[0],Tt=B[0][0],ut=[];for(let yt=1;yt<30;yt++){let At=ht+(Tt-ht)*yt/30;ut.push([At,Mn(At)+R*(As+S)])}let xt=[...B,...ut];for(let yt=0;yt<2;yt++)xt=xt.map((At,Zt)=>{let te=xt[(Zt-1+xt.length)%xt.length],Kt=xt[(Zt+1)%xt.length];return[At[0]*.5+(te[0]+Kt[0])*.25,At[1]*.5+(te[1]+Kt[1])*.25]});return xt};for(let R of[-1,1])n.land(Y(R,0,0),-.75,.24,w.sand,"#f2b877",{k:0,cell:1.1,b:.12}),n.land(Y(R,.42,.2),.1,qt,"#7edb74","#e9a765",{b:.12,cell:.5});{let R=Array.from({length:60},(T,S)=>{let L=S/60*2*mt,D=Math.pow(Math.abs(Math.cos(L)),.75)*Math.sign(Math.cos(L)),O=Math.pow(Math.abs(Math.sin(L)),.75)*Math.sign(Math.sin(L));return[-.05+D*6.1,-3.75+O*2.55]});n.land(R,qt-.1,Ke,"#8fe07c","#f0b06c",{cell:.5}),n.land($e(3.05,-.25,-3.35,44),Ke-.1,cc,"#a4e887","#f7bd7a",{cell:.5});for(let T=0;T<13;T++){let S=-4.9+T*.8;if(Math.abs(S+.25)<1.3)continue;let L=(S+.05)/6.1,D=Math.pow(Math.max(0,1-Math.pow(Math.abs(L),2/.75)),.375),O=-3.75+Math.pow(D,1)*2.55;n.in([S,Ke-.5,O-.02,-L*Math.abs(L)*.5],()=>n.plate(Ui(.42,.36,0,0,7),null,.08,"#d98a52",0,0,0))}}n.land($e(en[2],en[0],en[1],36),-.6,.2,w.sand,"#f2b877",{k:0,cell:1.1,b:.12}),n.land($e(en[2]-.34,en[0],en[1],34),.1,.42,"#7edb74","#e9a765",{b:.12,cell:.5}),n.ribbon(kn,150,1,"#59638f",w.white,{k:ce.tar,closed:!0,h:.12});for(let R=0;R<64;R++){let T=kn(R/64),S=kn((R+.38)/64);R%1===0&&n.ribbon(L=>[T[0]+(S[0]-T[0])*L,T[1]+(S[1]-T[1])*L+.012,T[2]+(S[2]-T[2])*L],1,.06,w.white,w.white,{k:0,h:.012})}for(let R of[-1,1]){let T=R*7.72,S=Mn(T);for(let L of[-.6,.6]){let O=Tt=>{let ut=kn(((R>0?.25:.75)+(Tt-.5)*.115*1+1)%1),xt=Math.hypot(ut[0]/Ro,(ut[2]-_i)/xr);return[ut[0]*(1+L/Ro),ut[1],_i+(ut[2]-_i)*(1+L/xr)]},B=.5+-1*(S-_i)/xr/(2*mt)/.115*(R>0?1:-1),ht=Tt=>O(B+(Tt-.5)*.95);n.tube(Array.from({length:9},(Tt,ut)=>{let xt=ht(ut/8);return[xt[0],xt[1]+.12+.62*Math.sin(ut/8*mt),xt[2]]}),.075,w.red,{seg:7,n:18});for(let Tt=1;Tt<8;Tt++){let ut=ht(Tt/8),xt=.12+.62*Math.sin(Tt/8*mt);n.tube([[ut[0],ut[1]-.05,ut[2]],[ut[0],ut[1]+xt,ut[2]]],.028,w.red,{seg:5,n:1,cap:[0,0]})}}}let U=(R,T)=>qt+.03,$=(R,T=.62,S="#ffe9c4")=>n.ribbon(L=>Co(R,L),R.length*5,T,S,"#f0c68e",{h:.06}),W=(R,T)=>{let S=Mn(R),L=D=>{let O=D*2-1;return[R,qt+.04+.42*(1-O*O),S+O*1.35]};n.ribbon(L,14,.74,"#ffe3b0",T,{h:.16});for(let D of[-1,1]){n.tube([0,.25,.5,.75,1].map(O=>{let B=L(O);return[B[0]+D*.36,B[1]+.3,B[2]]}),.045,T,{seg:6,n:12});for(let O=0;O<7;O++){let B=L(O/6);n.tube([[B[0]+D*.36,B[1]-.03,B[2]],[B[0]+D*.36,B[1]+.3,B[2]]],.026,w.white,{seg:5,n:1,cap:[0,0]})}}};W(-1.55,w.coral),W(3.1,w.teal),$([[3.45,U(),0],[3.2,U(),.3],[3.1,U(),.62]],.55),$([[-1.55,U(),2.85],[-1.55,U(),3.3],[-1.55,U(),3.5]],.8),$([[3.1,U(),2.85],[3.2,U(),3.9],[3.05,U(),5.6],[2.75,U(),6.8]]),$([[-4.75,U(),5.95],[-3.95,U(),5.35],[-2.8,U(),5.05],[-1.5,U(),5.75],[1.2,U(),6.05],[3,U(),5.75],[4.75,U(),5.35]],.66),$([[-1.55,U(),3],[-2.5,U(),3.45],[-2.85,U(),4.3],[-2.8,U(),5]],.55),$([[-5.2,Ke+.03,-1.95],[-3.4,Ke+.03,-1.75],[-2.7,Ke+.03,-1.9]],.5),$([[4.3,Ke+.03,-2.3],[3.2,Ke+.03,-1.8],[2.5,Ke+.03,-1.95]],.5);for(let R=0;R<8;R++)n.box(1.7,.14+R*.123,.115,R%2?w.white:w.cream,-.25,qt+(.14+R*.123)/2,.56-R*.108,{r:.025});for(let R of[-1,1])for(let T=0;T<2;T++)b(-.25+R*1.02,qt+.02+T*.55,.42-T*.42,.8,T%2?w.blue:w.coral);n.ribbon(R=>[-3.75+R*7.2,qt+.035,.66-.06*Math.sin(R*mt)],20,.62,"#ffe9c4","#f0c68e",{h:.06}),n.plate(He(2.9,1.35,.2,-2.42,-.42),null,.05,"#ffe9c4",0,qt+.012,0,{rx:-mt/2,b:.015,side:"#f0c68e"});{let D=qt+.04,O=cc+.02,B=(D+O)/2,ht=ut=>{let xt=ut<.46?ut/.46:ut>.54?(1-ut)/.46:1,yt=ut<.46?0:ut>.54?1:(ut-.46)/.08,At=.31+(.86-.31)*Math.min(1,xt)+(ut>.46&&ut<.54?.07*Math.sin(yt*mt):0),Zt=4-.56*gi(0,1,yt),te=ut<.46?D+(B-D)*xt:ut>.54?O-(O-B)*xt:B;return[-.25+Math.sin(At)*Zt,te,-3.35+Math.cos(At)*Zt]};n.ribbon(ht,56,.5,"#ffefd2",w.white,{h:.34});let Tt=(ut,xt,yt)=>{let At=[];for(let Zt=0;Zt<=16;Zt++){let te=xt+(yt-xt)*Zt/16,Kt=ht(te),he=ht(Math.min(1,te+.01)),ge=Math.hypot(he[0]-Kt[0],he[2]-Kt[2])||1;At.push([Kt[0]+(he[2]-Kt[2])/ge*ut,Kt[1]+.24,Kt[2]-(he[0]-Kt[0])/ge*ut])}n.tube(At,.026,w.blue,{seg:5,n:32});for(let Zt=0;Zt<=16;Zt+=2)n.tube([[At[Zt][0],At[Zt][1]-.24,At[Zt][2]],At[Zt]],.018,w.blue,{seg:4,n:1,cap:[0,0]})};Tt(-.22,.02,.46),Tt(-.22,.54,.98),n.in([1.15,qt+.05,.82],()=>{n.tube([[0,0,0],[0,.6,0]],.025,w.navy,{seg:5,n:1}),n.box(.26,.26,.03,w.blue,0,.68,0,{r:.01}),n.ball(0,.74,.02,[.022,.022,.012],w.white,6,4),n.tube([[0,.71,.02],[0,.65,.02],[.05,.64,.02],[.06,.6,.02]],.011,w.white,{seg:4,n:5}),n.tube(Array.from({length:8},(ut,xt)=>[-.005+Math.cos(1.9+xt*.6)*.045,.625+Math.sin(1.9+xt*.6)*.045,.02]),.009,w.white,{seg:4,n:10})})}c(-2.45,qt,-.3,1,()=>n.in([-2.45,qt+.03,-.28],()=>{C(0,0,2.5,1.3,.02,.45),n.box(1.7,.012,.05,w.white,0,.02,.52,{r:0}),n.box(1.7,.012,.05,w.white,0,.02,-.52,{r:0});for(let R of[-1.12,1.12])n.tube([[R,0,-.5],[R,1.36,-.5]],.05,w.white,{seg:7,n:1});n.box(2.5,.12,.5,w.white,0,1.42,-.42,{r:.05}),n.box(2.52,.05,.52,w.blue,0,1.42,-.42,{r:.02}),d(ce.lamp,()=>n.box(1.9,.02,.2,"#fff3d2",0,1.352,-.42,{r:0}),.6),l(0,1.1,.1,1.9,.9,0),N(-.02,0,.04,mt/2,.86),u(1.32,.38,-.5,{steth:1,top:"#12a594",scale:.62,do:"wave"})}),"bay"),c(4.8,.5,8.05,.5,()=>{let R=[4.15,.57,7.15],T=[5.5,.47,8.95],S=O=>[R[0]+(T[0]-R[0])*O,R[1]+(T[1]-R[1])*O+.46*Math.sin(O*mt),R[2]+(T[2]-R[2])*O];n.ribbon(S,16,.68,"#ffe3b0",w.plum,{h:.15});let L=[T[2]-R[2],-(T[0]-R[0])],D=Math.hypot(...L);for(let O of[-1,1])n.tube([0,.25,.5,.75,1].map(B=>{let ht=S(B);return[ht[0]+L[0]/D*O*.33,ht[1]+.3,ht[2]+L[1]/D*O*.33]}),.045,w.plum,{seg:6,n:14});for(let O of[-1,1])for(let B=0;B<7;B++){let ht=S(B/6),Tt=ht[0]+L[0]/D*O*.33,ut=ht[2]+L[1]/D*O*.33;n.tube([[Tt,ht[1]-.03,ut],[Tt,ht[1]+.3,ut]],.026,w.white,{seg:5,n:1,cap:[0,0]})}},"footbridge");let K=(R,T)=>{let S=Ce[R];c(...S.at,S.r*.72,()=>n.in([...S.at,S.ry],()=>T(S)),R)};yield,K("clinic",()=>{let R=(D,O,B,ht,Tt)=>{let ut=D?"#ffe3c2":"#d9ecff",xt=D?"#e2a970":"#f3e2c6",yt=.78,At=B+.045;n.turn([[O-yt,B],[O-yt,B+S]],ut,0,0,0,{seg:16,a0:-ht,a1:ht}),n.grid(20,2,(Kt,he)=>{let ge=-ht+2*ht*Kt,X=O-.08-(yt-.08)*he;return[Math.sin(ge)*X,At,Math.cos(ge)*X]},xt,{wrap:!1});let Zt=D?[-ht,-.34,.34,ht]:[-ht,-Tt-.02,Tt+.02,ht];for(let Kt of Zt)n.in([Math.sin(Kt)*(O-yt/2),B,Math.cos(Kt)*(O-yt/2),Kt],()=>n.box(.05,S-.05,yt-.1,w.white,0,S/2,0,{r:0}));let te=(Kt,he,ge,X=0)=>n.in([Math.sin(Kt)*he,At,Math.cos(Kt)*he,Kt+X],ge);if(!D)te(-.62,O-.42,()=>{n.box(.72,.3,.16,w.brown,0,.15,.02,{r:.03}),n.box(.78,.04,.22,w.white,0,.31,.02,{r:.02}),n.box(.13,.1,.02,w.navy,.18,.39,0,{r:0}),u(-.08,-.16,0,{scale:.5,top:"#1f8fff",look:"bun",smile:1}),P(0,.82,-.27,.12)}),te(-1,O-.46,()=>{b(0,0,-.05,.8,w.yellow)}),l(-Math.sin(.65)*1.9,B+.8,Math.cos(.65)*1.9,1.3,1.1,0),te(.55,O-.45,()=>{q(0,0,0,.9,w.teal,.72),u(0,0,.9,{sit:1,scale:.5,coat:1,look:"short"},0)}),te(.95,O-.45,()=>{q(0,0,0,-.9,w.coral,.72),u(0,0,-.9,{sit:1,scale:.5,top:"#8a5cf0",look:"long"},0)}),te(.75,O-.3,()=>{n.drum(.1,.16,w.white,0,0,0,{seg:10})}),te(.75,O-.74,()=>{n.box(.3,.22,.03,w.yellow,0,.62,.03,{r:0}),n.box(.22,.14,.03,"#7fd0e8",0,.62,.04,{r:0})}),l(Math.sin(.75)*1.8,B+.8,Math.cos(.75)*1.8,1.3,1.1,0);else{te(-.68,O-.44,()=>{G(.02,0,0,mt/2,.62,w.sky),u(-.19,0,mt/2,{sit:1,scale:.46,top:"#bfe3ff",look:"short",hair:"#dcd8d6",book:1},.05),n.box(.1,.2,.1,w.white,-.36,.1,.12,{r:.02})}),te(-.43,O-.5,()=>u(0,0,-.75,{scale:.5,top:"#12a594",steth:1,look:"bun"})),te(-.7,O-.75,()=>k(0,.68,.03,.08,w.blue,.03)),l(-Math.sin(.68)*1.55,B+.85,Math.cos(.68)*1.55,1.2,1.1,0),te(0,O-.45,()=>{n.drum(.24,.03,w.white,0,.2,-.02,{seg:16}),n.tube([[0,0,-.02],[0,.2,-.02]],.03,w.steel,{seg:6,n:1})});for(let[Kt,he,ge,X]of[[-.24,.42,1,{top:"#ff7fa8",look:"long"}],[.24,.42,-1,{top:"#ffc531",look:"curls"}],[-.12,.68,.4,{top:"#43b75f",look:"short"}],[.13,.68,-.4,{coat:1,look:"bun",steth:1}]])te(Kt,O-he,()=>u(0,0,ge,{scale:.44,...X}));l(0,B+.85,1.5,1.2,1.1,0),te(.52,O-.45,()=>{q(0,0,0,.95,w.plum,.68),u(0,0,.95,{sit:1,scale:.47,top:"#ff9a3c",look:"scarf"},0)}),te(.84,O-.45,()=>{q(0,0,0,-.95,w.teal,.68),u(0,0,-.95,{sit:1,scale:.47,top:"#fffaf2",look:"short",glasses:1},0)}),te(.68,O-.74,()=>{n.box(.26,.03,.12,w.brown,0,.5,.05,{r:0});for(let Kt=0;Kt<5;Kt++)n.box(.035,.12,.09,[w.red,w.blue,w.yellow,w.teal,w.plum][Kt],-.09+Kt*.043,.57,.05,{r:0})}),l(Math.sin(.68)*1.55,B+.85,Math.cos(.68)*1.55,1.2,1.1,0)}},T=[2.3,1.96,1.36,1.04],S=1.12,L=[[1.18,.22],[1,0],0,0];C(0,0,6.6,6.6,.012,.5),n.drum(2.78,.16,w.cream,0,0,0,{seg:40}),T.forEach((D,O)=>{let B=.14+O*S,ht=[13,11,9,7][O],Tt=[["#ffb08a","#ffd27a"],["#8fd8c8","#bfe6ff"],["#ffd27a","#ffb3c8"],["#bfc8ff","#ffd9a8"]][O];if(L[O]){let[xt,yt]=L[O];n.turn([[D-.06,B],[D-.06,B+S]],w.white,0,0,0,{seg:30,a0:xt,a1:2*mt-xt}),yt&&n.turn([[D-.06,B],[D-.06,B+S]],w.white,0,0,0,{seg:4,a0:-yt,a1:yt}),R(O,D,B,xt,yt)}else n.turn([[D-.06,B],[D-.06,B+S]],w.white,0,0,0,{seg:36});for(let xt=0;xt<ht;xt++){let yt=(xt+(O%2?.5:0))/ht*2*mt;O===0&&xt===0||n.in([Math.sin(yt)*(D-.07),B+.1,Math.cos(yt)*(D-.07),yt],()=>{let At=2*D*Math.sin(mt/ht)*(L[O]&&Math.abs(Math.atan2(Math.sin(yt),Math.cos(yt)))<L[O][0]?.74:.62);if(!(L[O]&&Math.abs(Math.atan2(Math.sin(yt),Math.cos(yt)))<L[O][0]-.08))return h(0,0,0,At,.72,w.white,{glass:Tt[xt%2],on:bn()<.92?1:0,bar:0,d:.17});let te=Ui(At,.78,0,-.02,7),Kt=.5*2*D*Math.sin(mt/ht)+.015;n.plate([[-Kt,-.1],[Kt,-.1],[Kt,1],[-Kt,1]],[te],.15,w.white,0,0,.05,{b:.02}),bn()<.5&&n.box(At*.8,.05,.1,w.white,0,0,.15,{r:.02})})}n.turn([[D-.1,B+S-.13],[D+.2,B+S-.13],[D+.27,B+S-.07],[D+.27,B+S+.12],[D+.2,B+S+.17],[D+.1,B+S+.17],[D+.08,B+S+.06],[0,B+S+.06]],w.white,0,0,0,{seg:40}),n.turn([[D+.275,B+S-.05],[D+.29,B+S-.03],[D+.29,B+S+.04],[D+.275,B+S+.06]],w.blue,0,0,0,{seg:40});let ut=Math.round(D*11);for(let xt=0;xt<ut;xt++){let yt=(xt+Fi(-.2,.2))/ut*2*mt,At=D+.1,Zt=Fi(.13,.21);y(Math.sin(yt)*At,B+S+.1,Math.cos(yt)*At,Zt),xt%3===0&&n.as(ce.leaf,()=>n.ball(Math.sin(yt)*(At+.12),B+S+.24,Math.cos(yt)*(At+.12),.07,Ts([w.pink,w.yellow,w.white,w.coral]),6,4)),xt%4===1&&n.as(ce.leaf,()=>n.tube([[Math.sin(yt)*(D+.24),B+S+.16,Math.cos(yt)*(D+.24)],[Math.sin(yt)*(D+.33),B+S-.02,Math.cos(yt)*(D+.33)],[Math.sin(yt)*(D+.32),B+S-Fi(.3,.5),Math.cos(yt)*(D+.32)]],[.07,.08,.03],Ts([w.green,w.leaf3]),{seg:5,n:4,cp:1}))}});{let B=.14+4*S,ht=ut=>{let xt=hc+ut*uc,yt=2.84-ut*1.36;return[Math.sin(xt)*yt,.12+(B-.12)*gi(-.04,1.04,ut),Math.cos(xt)*yt,xt]},Tt=(ut,xt,yt,At,Zt,te)=>n.grid(110,1,(Kt,he)=>{let[ge,X,Pe,ve]=ht(Kt),I=he?yt:ut,_=he?At:xt;return[ge+Math.sin(ve)*I,X+_,Pe+Math.cos(ve)*I]},Zt,{wrap:!1,flip:te});Tt(-.24,0,.22,0,"#ffe2ae",1),Tt(.22,-.14,.22,.2,w.white,1),Tt(.15,.2,.15,0,w.white,1),Tt(.15,.2,.22,.2,w.white,1),Tt(.225,-.05,.225,.03,w.blue,1),Tt(.22,-.14,-.24,-.14,"#e8ddf5",1),Tt(-.24,-.14,-.24,0,w.white,1)}{let D=.14+2*S+.07,O=(B,ht,Tt)=>n.in([Math.sin(B)*ht,D,Math.cos(B)*ht,B],Tt);O(-.42,1.62,()=>{x(0,-.08,0,.5,w.yellow),u(-.1,-.05,.15,{sit:1,scale:.46,top:"#bfe3ff",look:"short",hair:"#dcd8d6"},.13),u(.13,-.05,-.2,{sit:1,scale:.46,saree:1,top:"#ff7fa8",look:"bun"},.13)}),O(.3,1.66,()=>{et(0,0,0,-.35,.66),u(-.012,0,-.35,{sit:1,scale:.46,top:"#ffd7a0",look:"long",smile:1},0),u(.13,-.24,-.35,{scale:.5,top:"#12a594",steth:1,look:"bun"})}),O(.78,1.62,()=>b(0,0,0,.8,w.blue)),O(-.86,1.62,()=>b(0,0,0,.8,w.coral)),l(0,D+.7,1.75,1.5,.9,0)}n.in([0,.14+4*S+.05,0],()=>{n.drum(.95,.2,w.white,0,0,0,{seg:24});for(let D=0;D<8;D++){let O=(D+.5)/8*2*mt;n.tube([[Math.sin(O)*.78,.18,Math.cos(O)*.78],[Math.sin(O)*.78,.72,Math.cos(O)*.78]],.075,w.white,{seg:6,n:1,cap:[0,0]})}d(ce.win,()=>n.drum(.62,.56,"#ffe9a8",0,.18,0,{seg:18})),n.turn([[.7,0],[.98,.02],[1.02,.1],[.96,.17],[.8,.19]],w.white,0,.7,0,{seg:28}),d(ce.lamp,()=>n.grid(28,8,(D,O)=>{let B=D*2*mt,ht=O*mt/2,Tt=Math.cos(ht)*.82*(1+.05*Math.sin(ht*2));return[Math.sin(B)*Tt,.87+Math.sin(ht)*1,Math.cos(B)*Tt]},"#c9f04d"),.55);for(let D=0;D<8;D++){let O=D/8*2*mt;n.tube([0,1,2,3,4,5].map(B=>{let ht=B/5*mt/2,Tt=Math.cos(ht)*.85*(1+.05*Math.sin(ht*2));return[Math.sin(O)*Tt,.87+Math.sin(ht)*1.03,Math.cos(O)*Tt]}),.032,w.white,{seg:5,n:6,cap:[0,0]})}n.turn([[.13,0],[.07,.08],[.1,.16],[.03,.26],[.015,.5],[0,.52]],w.yellow,0,1.87,0,{seg:8}),l(0,1.3,0,3,.8,3.4)}),E(0,.14+4*S+2.3,0,1.05,w.blue,.62);for(let D=0;D<4;D++){let B=T[D]+.3,ht=.14+(D+1)*S+.1,Tt=D?.14+D*S+.2:.05;n.as(ce.fall,()=>n.grid(4,8,(ut,xt)=>{let yt=(ut-.5)*.34,At=B+.02+.1*Math.sqrt(xt);return[Math.sin(-.72)*At+Math.cos(-.72)*yt,ht+(Tt-ht)*xt*xt*.9+(Tt-ht)*xt*.1,Math.cos(-.72)*At-Math.sin(-.72)*yt]},"#bff0ff",{wrap:!1,flip:!0}))}n.in([0,1.42,2.72],()=>{n.plate(He(2,1,.3,0,-.5),null,.13,w.white,0,0,0,{rx:-mt/2,b:.04,back:!0,side:w.white}),n.plate(He(2.04,1.04,.32,0,-.52),null,.045,w.blue,0,0,0,{rx:-mt/2,b:0,side:w.blue});for(let D of[-1,1])n.tube([[D*.84,-1.32,.34],[D*.84,-.05,.34]],.055,w.white,{seg:8,n:1});d(ce.lamp,()=>n.plate($e(.2,0,0,16),null,.02,"#fff3d2",0,-.07,0,{rx:mt/2,b:0}),.8);for(let D of[-1,1])n.tube([[D*.3,.05,.2],[D*.3,.3,.2]],.03,w.white,{seg:5,n:1});P(0,.62,.22,.52,w.blue,w.white,{back:!0}),l(0,.5,.8,1.4,.8,1.3)}),n.in([0,.14,2.2],()=>{let D=Ui(1,1.15,0,0,12);n.plate(mi(D,.17).map(([O,B])=>[O,B<=.001?-.14:B]),[D],.44,w.blue,0,0,.12,{b:.04}),d(ce.win,()=>n.plate(D,null,0,"#ffd9a0",0,0,0,{b:0}));for(let O of[-1,1])n.box(.38,.9,.05,"#3d55ff",O*.62,.46,.42,{r:.02,ry:-O*1.15});l(0,1,.7,2.1,1.1,1.5)}),u(.62,2.88,.25,{coat:1,steth:1}),u(-.62,2.86,.3,{top:"#12a594",steth:1,look:"bun",do:"wave"})}),yield,K("syllabus",()=>{C(0,0,4,4),n.drum(1.66,.14,w.cream,0,0,0,{seg:32}),n.drum(1.5,.12,w.white,0,.13,0,{seg:32}),n.turn([[1.12,.2],[1.12,1.75]],w.coral,0,0,0,{seg:28});for(let R=0;R<10;R++){let T=(R+.5)/10*2*mt,S=R/10*2*mt;n.turn([[.13,0],[.13,.07],[.085,.12],[.08,1.2],[.14,1.3],[.14,1.38]],w.white,Math.sin(T)*1.33,.25,Math.cos(T)*1.33,{seg:8}),n.in([Math.sin(S)*1.11,.3,Math.cos(S)*1.11,S],()=>R?h(0,.1,0,.42,.92,"#ffd9b0",{glass:Ts(["#ffe3a0",w.glass]),d:.08}):p(0,0,.02,.5,1.08,w.blue,"#ffd9b0"))}n.turn([[1.1,1.6],[1.5,1.6],[1.56,1.67],[1.56,1.83],[1.5,1.9],[1.2,1.92],[0,1.96]],w.white,0,0,0,{seg:36}),n.turn([[1.565,1.71],[1.58,1.73],[1.58,1.78],[1.565,1.8]],w.coral,0,0,0,{seg:36}),n.turn([[.62,0],[.5,.12],[.4,.2]],w.coral,0,1.93,0,{seg:20}),n.in([0,2.42,.02,0,-0],()=>n.in([0,0,0,0,.62],()=>{for(let R of[-1,1]){n.in([R*.76,.03,0,0,0,R*.1],()=>n.box(1.52,.1,1.62,w.blue,0,-.02,0,{r:.045})),((S,L,D)=>n.grid(10,1,(O,B)=>[R*O*1.4*L,S+.23*Math.sin(Math.min(1,O*1.75)*mt*.62)*(1-.42*O)+.05*O,(B-.5)*1.44],D,{wrap:!1,flip:R>0}))(.05,1,"#fffdf6");for(let S of[-1,1])n.grid(10,1,(L,D)=>[R*L*1.4,(0+.12*L)*(1-D)+D*(.05+.23*Math.sin(Math.min(1,L*1.75)*mt*.62)*(1-.42*L)+.05*L),S*.72],"#ffe6bd",{wrap:!1,flip:R*S<0});n.box(.03,.13,1.44,"#ffe6bd",R*1.4,.13,0,{r:0});for(let S=0;S<5;S++)R>0&&S<2||n.grid(6,1,(L,D)=>{let O=.18+L*(.62-S%3*.1);return[R*O*1.4,.062+.23*Math.sin(Math.min(1,O*1.75)*mt*.62)*(1-.42*O)+.05*O,-.5+S*.235+D*.075]},S===0?w.coral:"#a9b4dd",{wrap:!1,flip:R>0});R>0&&n.in([.62,.29,-.38,0,-mt/2+0,-.06],()=>n.plate($e(.23,0,0,16),null,.03,w.yellow,0,0,0))}n.tube([[0,.1,.72],[.02,.02,.95],[-.02,-.2,1.02]],[[.06,.015],[.06,.015],[.06,.015]],w.red,{seg:5,n:5})})),l(0,2.6,1.4,1.8,.7,0),u(.9,1.95,.2,{book:1}),u(-1.5,1.4,.6,{})}),t.part("page",[Ce.syllabus.at[0],Ke+2.42,Ce.syllabus.at[2]+.02],()=>t.g.in([0,0,0,0,.62],()=>{for(let R of[0,1])t.g.grid(8,1,(T,S)=>[T*1.34,.09+.16*Math.sin(T*mt)*.6,(S-.5)*1.4],R?"#fffdf6":"#f4ecd8",{wrap:!1,flip:!!R})}),Ce.syllabus.ry),yield,K("certificate",()=>{let R="#f2694a",T="#fff0d2",S="#1b8fa8";C(0,-.1,4.7,3),n.box(3.8,.14,2,T,0,.05,0,{r:.05});for(let L of[-1,1])n.in([L*1.24,.1,-.1],()=>{n.box(1.42,1.62,1.5,R,0,.81,0,{r:.06});for(let D=0;D<2;D++){let O=(D-.5)*.64;n.plate(ou(.62,1.04,0,-.1),[Ui(.42,.76,0,.02,8)],.2,T,O,0,.83,{b:.02}),h(O,.03,.755,.36,.66,T,{d:.02,bar:0,glass:"#ffd9a0"}),h(O,1.06,.75,.3,.4,T)}n.box(1.52,.09,1.6,T,0,.98,0,{r:.03}),n.box(1.56,.1,1.64,T,0,1.62,0,{r:.035}),n.in([0,1.66,0],()=>{n.plate([[-.84,0],[.84,0],[0,.62]],null,1.44,S,0,0,0,{ry:mt/2,b:0,back:!0});for(let D of[-1,1])n.in([0,.31,D*.42,D>0?0:mt,.636],()=>{for(let O=0;O<6;O++)n.box(.255,.07,1.1,O%2?S:lc(S,"#fff",.14),(O-2.5)*.26,.02,0,{r:.03})});n.tube([[-.82,.64,0],[.82,.64,0]],.06,T,{seg:6,n:1})}),h(L*0,.4,-.76,.01,.01,T,{bar:0})});n.box(1.16,3.1,1.3,R,0,1.6,.12,{r:.07});for(let L of[-1,1])n.box(.14,3.1,.14,T,L*.54,1.6,.75,{r:.04});n.box(1.3,.12,1.44,T,0,2.02,.12,{r:.04}),p(0,.1,.78,.56,1.2,S,T),h(0,1.45,.77,.4,.42,T),n.in([0,2.58,.8],()=>{n.plate($e(.47,0,0,28),null,.12,T,0,0,0,{b:.03}),d(ce.win,()=>n.plate($e(.39,0,0,26),null,.02,"#fffaf0",0,0,.07,{b:0}),.8);for(let L=0;L<12;L++)n.in([0,0,.085,0,0,L*mt/6],()=>n.box(.028,L%3?.05:.09,.012,w.navy,0,.33,0,{r:0}))});for(let L of[-1,1])n.in([L*.585,2.58,.12,L*mt/2],()=>{n.plate($e(.4,0,0,22),null,.08,T,0,0,0,{b:.02}),d(ce.win,()=>n.plate($e(.32,0,0,20),null,.02,"#fffaf0",0,0,.05,{b:0}),.8),n.box(.03,.24,.01,w.navy,0,.1,.07,{r:0}),n.box(.03,.17,.01,w.navy,.06,-.03,.07,{r:0,rz:1.2})});n.box(1.36,.13,1.5,T,0,3.18,.12,{r:.04}),n.in([0,3.23,.12,mt/4],()=>n.turn([[.98,0],[.62,.42],[.2,1.02],[0,1.2]],S,0,0,0,{seg:4})),E(0,4.32,.12,.9,w.yellow,.5),l(0,.9,1.2,1.9,.9,1.1);for(let L of[-1,1])b(L*.7,.12,1.2,.9,w.blue);u(.95,1.55,-.2,{paper:1,do:"cheer"}),u(-.62,1.72,.3,{do:"wave"})});for(let[R,T,S]of[["hour",.2,.045],["minute",.31,.032]])t.part(R,null,()=>{t.g.box(S,T,.02,w.navy,0,T/2-.03,0,{r:0}),t.g.ball(0,0,.01,.035,w.coral,8,5)});yield,K("doctors",()=>{let R="#4db4ff";C(0,-.1,3.2,2.9),[[2.3,1.9,0,0],[1.86,1.6,.98,-.12],[1.3,1.25,1.92,-.26]].forEach(([L,D,O,B],ht)=>{n.box(L,.98,D,ht===1?w.white:R,0,O+.49,B-.05,{r:.13}),n.box(L+.1,.09,D+.1,ht===2?"#2f7fe0":ht===1?R:w.white,0,O+.98,B-.05,{r:.04});let Tt=B-.05+D/2;if(ht<2){for(let ut of ht?[-1,1]:[-1,1])h(ut*L*.31,O+.27,Tt-.005,.48,.48,ht?"#ffc531":w.white,{kind:"circle",glass:"#ffe3a8",bar:0,d:.12,on:1});ht&&h(0,O+.27,Tt-.005,.48,.48,"#ffc531",{kind:"circle",glass:"#ffe3a8",bar:0,d:.12,on:1})}else h(0,O+.22,Tt-.005,.6,.6,w.white,{kind:"circle",glass:"#ffe3a8",bar:0,d:.12,on:1});for(let ut of[-1,1])n.in([ut*(L/2-.005),O+.3,B-.05,ut*mt/2],()=>h(0,0,0,.42,.42,w.white,{kind:"circle",bar:0,on:1}))}),p(0,.02,.9,.52,.84,w.navy);for(let[L,D,O]of[[-.98,1.03,.68],[.98,1.03,.68],[-.76,2,.45],[.78,2,.45]])y(L,D,O,.17);for(let L of[-1,1])A(L*1.32,0,1.12,.72);let S=w.navy;n.tube([[-.42,3.3,-.02],[-.6,2.98,.42],[-.82,2.2,.76],[-.62,1.62,1.02],[0,1.38,1.1],[.62,1.62,1.02],[.82,2.2,.76],[.6,2.98,.42],[.42,3.3,-.02]],.075,S,{seg:8,n:44});for(let L of[-1,1])n.tube([[L*.42,3.3,-.02],[L*.34,3.52,-.2],[L*.2,3.46,-.32]],.05,w.steel,{seg:7,n:8}),n.ball(L*.18,3.44,-.34,.085,S,8,6);l(0,.7,1.4,1.7,.9,0),u(-.72,1.5,.1,{coat:1,do:"wave",old:1}),u(.75,1.45,-.3,{coat:1})});{let R=Ce.doctors.at;t.part("chest",[R[0],R[1]+1.38,R[2]+0],()=>{let T=t.g;T.in([0,0,1.1],()=>{T.tube([[0,0,0],[0,-.3,.05],[0,-.52,.05]],.07,w.navy,{seg:8,n:6}),T.in([0,-.72,.05,0,mt/2],()=>{T.drum(.27,.12,w.steel,0,-.03,0,{seg:22,b:.03}),T.drum(.2,.03,w.white,0,.085,0,{seg:20,b:.01})})})},Ce.doctors.ry)}yield,K("parents",()=>{C(0,0,4,3.8,.03,.3),n.drum(1.72,.07,"#ffd9a8",0,0,0,{seg:36,b:.03}),n.as(ce.pave,()=>n.turn([[1.6,.072],[0,.0721]],"#ffe9c8",0,0,0,{seg:32}));let R=(T,S)=>{let L=[];for(let O=0;O<=14;O++){let B=T+(S-T)*O/14;L.push([Math.sin(B)*1.62,.2,Math.cos(B)*1.62])}n.tube(L,[[.1,.2],[.1,.2]],w.white,{seg:8,n:14,rt:[0,1,0]});for(let O=0;O<=14;O+=2)y(L[O][0],.34,L[O][2],.17)};R(1.05,mt*1.02),R(mt*1.02,2*mt-1.05);for(let T of[-1,1])n.in([Math.sin(T*1.02)*1.62,0,Math.cos(T*1.02)*1.62],()=>{n.box(.3,.72,.3,w.white,0,.36,0,{r:.06}),d(ce.lamp,()=>n.ball(0,.84,0,.13,"#fff3d2",8,6)),l(0,.84,0,1.6,1,1.5)});n.tube([[0,0,-.1],[.06,.6,-.08],[-.04,1.2,-.1],[0,1.7,-.1]],[.3,.2,.18,.14],w.dark,{seg:9,n:8});for(let[T,S,L]of[[.8,1.95,.1],[-.75,1.9,0],[.1,1.9,.7],[0,2,-.7]])n.tube([[0,1.1,-.1],[T*.5,1.45,S*0+L*.5-.1],[T,S,L]],[.12,.08,.06],w.dark,{seg:6,n:4});n.as(ce.leaf,()=>{let T=(S,L,D)=>{let O=Math.sin(S*4.6+1.5*Math.sin(L*4.2+D*2.6)+1.3*Math.sin(D*5.1-S*2));return 1-Math.pow(1-Math.abs(O),3)};for(let S of[-1,1]){let L=(D,O)=>{let B=D*2*mt,ht=(O-.5)*mt,Tt=Math.sin(B)*Math.cos(ht),ut=Math.sin(ht),xt=Math.cos(B)*Math.cos(ht);return[Tt,ut,xt,T(Tt*S+.3,ut,xt)]};n.grid(44,24,(D,O)=>{let[B,ht,Tt,ut]=L(D,O),xt=.9+.11*ut,yt=B*S>0?B*.8:B*.26;return[S*.1+yt*xt,2.42+(ht>0?ht*.86:ht*.62)*xt+.05*Tt,-.1+Tt*1.12*xt]},(D,O)=>{let B=L(D,O)[3];return lc("#1f7d4a",S>0?"#57c76a":"#6fd37a",gi(.15,.8,B))})}n.ball(0,1.86,-.86,[.52,.3,.34],"#3aa35a",14,8,(S,L)=>1+.05*Math.sin(L*22));for(let S=0;S<22;S++){let L=S*2.4,D=2+S%5*.22,O=Math.sqrt(Math.max(.05,1-Math.pow((D-2.42)/.92,2)));n.ball(Math.sin(L)*O*.92,D,Math.cos(L)*O*1.12-.1,.06,S%2?w.yellow:"#fff",6,4)}}),n.turn([[.62,0],[.62,.24],[.66,.24],[.66,.31],[.42,.31]],w.orange,0,.06,-.1,{seg:20}),x(-.98,.62,.75),x(.98,.66,-.75,.75,w.teal),u(-.95,.72,.7,{sit:1,old:1,saree:1},.07),u(-.55,1,.4,{kid:1,do:"wave"},.07),u(1.02,.78,-.7,{sit:1},.07)});{let R=Ce.parents.at;t.part("swing",[R[0]+.86,R[1]+1.95,R[2]+.12],()=>{for(let T of[-1,1])t.g.tube([[T*.16,0,0],[T*.16,-1.45,0]],.014,"#fff",{seg:4,n:1});t.g.box(.42,.05,.2,w.red,0,-1.46,0,{r:.015})},Ce.parents.ry)}yield,K("fees",()=>{let R=w.pink;C(0,-.05,3.1,2.8),n.box(2.05,1.5,1.6,R,0,.78,-.1,{r:.12}),n.box(2.2,.12,1.76,w.white,0,.06,-.1,{r:.04}),n.box(2.2,.13,1.76,"#ff5f90",0,1.56,-.1,{r:.05}),n.plate(He(1.5,1.02,.1,0,.42),[He(1.22,.72,.07,0,.58)],.16,w.white,0,0,.74,{b:.03}),d(ce.win,()=>n.plate(He(1.22,.72,.07,0,.58),null,0,"#ffdf9a",0,0,.71,{b:0}));for(let T=0;T<3;T++)n.box(.035,.72,.04,w.yellow,(T-1)*.36,.94,.77,{r:0});n.box(1.66,.1,.44,w.blue,0,.5,.92,{r:.04});for(let T=0;T<4;T++)n.box(.18,.02,.1,[w.yellow,w.white,w.mint,w.coral][T],-.48+T*.3,.565,.95,{r:0,ry:.2*T});g(0,1.5,.72,2.1,.72,w.yellow);for(let T of[-1,1])n.in([T*1.02,.55,-.1,T*mt/2],()=>h(0,0,0,.5,.62,w.white)),b(T*1.25,0,.75,1,w.blue);for(let T of[-.95,-.3,.4])n.turn([[.1,0],[.1,.04],[.03,.07],[.03,.46],[.06,.5],[0,.55]],w.yellow,T,0,1.45,{seg:8});n.tube([[-.95,.45,1.45],[-.62,.3,1.45],[-.3,.45,1.45],[.05,.3,1.45],[.4,.45,1.45]],.025,w.red,{seg:6,n:16}),n.turn([[.5,0],[.38,.14],[.24,.2],[.24,.3]],w.white,0,1.62,-.1,{seg:16}),l(0,1,1.1,1.9,1.1,1.3),u(-.62,1.75,mt,{}),u(.05,1.8,mt,{saree:1}),u(.95,1.5,-.4,{paper:1,do:"cheer"})});{let R=Ce.fees.at;t.part("ticket",[R[0],R[1]+1.9,R[2]-.1],()=>{let T=t.g,S=[],L=.17,D=[[-1.05,0],[1.05,0]];for(let B=0;B<=8;B++){let ht=-mt/2-B/8*mt;S.push([1.05+Math.cos(ht)*L*1,.52+Math.sin(ht)*L])}let O=[[-1.05,0],[1.05,0],...S,[1.05,1.04],[-1.05,1.04],...S.map(([B,ht])=>[-B,1.04-ht])];T.in([0,0,0,0,0,.1],()=>{T.plate(O,null,.2,w.yellow,0,0,0,{b:.04,back:!0,side:"#f09a1c"});for(let B of[-1,1]){T.plate(He(1.1,.7,.08,-.16,.17),[He(.98,.58,.06,-.16,.23)],.03,"#f08a1c",0,0,B*.105,{b:0,ry:B>0?0:mt});for(let ht=0;ht<5;ht++)T.box(.035,.1,.03,"#f08a1c",.62*B,.14+ht*.19,B*.108,{r:0});T.in([-.16*B,.52,B*.11,B>0?0:mt],()=>{let ht=[];for(let Tt=0;Tt<10;Tt++){let ut=mt/2+Tt*mt/5,xt=Tt%2?.1:.23;ht.push([Math.cos(ut)*xt,Math.sin(ut)*xt])}T.plate(ht,null,.04,w.coral,0,0,.01,{b:0})})}})},Ce.fees.ry)}yield,K("questions",()=>{C(0,0,2.6,2.6),n.drum(1.02,.12,w.white,0,0,0,{seg:28}),n.turn([[.8,.1],[.8,.62],[.88,.62],[.9,.72],[.86,.76],[.5,.76]],w.yellow,0,0,0,{seg:28}),d(ce.win,()=>n.turn([[.62,.74],[.62,1.42]],"#ffe6ae",0,0,0,{seg:20}));for(let T=0;T<8;T++){let S=(T+.5)/8*2*mt;n.tube([[Math.sin(S)*.78,.72,Math.cos(S)*.78],[Math.sin(S)*.78,1.45,Math.cos(S)*.78]],.045,w.white,{seg:6,n:1,cap:[0,0]}),n.in([Math.sin(S+mt/8)*.8,.18,Math.cos(S+mt/8)*.8,S+mt/8],()=>n.plate(He(.4,.32,.05),null,.05,T%2?w.coral:w.blue,0,0,0,{b:.015}))}let R=16;for(let T=0;T<R;T++)n.turn([[1.16,0],[1.18,.05],[1,.2],[.42,.46],[.3,.5]],T%2?w.white:w.blue,0,1.42,0,{seg:2,a0:T/R*2*mt,a1:(T+1)/R*2*mt});for(let T=0;T<R;T++){let S=(T+.5)/R*2*mt;n.ball(Math.sin(S)*1.13,1.41,Math.cos(S)*1.13,[.2,.09,.09].map(L=>L*.95),T%2?w.white:w.blue,6,4)}n.drum(.34,.12,w.yellow,0,1.88,0,{seg:18}),l(0,1.1,1.1,1.9,1.1,1.1),u(-.55,1.35,mt-.4,{}),u(1.15,1,-.5,{do:"wave"})});{let R=Ce.questions.at;t.part("mark",[R[0],R[1]+2,R[2]],()=>{let T=t.g;T.tube([[-.36,.92,0],[-.3,1.18,0],[0,1.3,0],[.33,1.14,0],[.32,.82,0],[.08,.62,0],[0,.38,0]],.155,w.coral,{seg:10,n:30}),T.ball(0,.08,0,.18,w.coral,12,8)})}yield,K("free",()=>{C(0,0,3.3,2.5),n.box(2.3,.1,1.7,w.cream,0,.03,0,{r:.04});for(let[T,S]of[[-1.02,-.6],[1.02,-.6],[-1.02,.62],[1.02,.62]])n.tube([[T,.05,S],[T,1.62,S]],.06,w.white,{seg:7,n:1});n.box(2.1,.56,.56,w.teal,0,.34,.42,{r:.06}),n.box(2.24,.09,.7,w.white,0,.66,.42,{r:.035});for(let T=0;T<6;T++)n.box(.2,.32,.03,T%2?w.yellow:w.white,-.85+T*.34,.34,.71,{r:.012});n.box(2.1,1.5,.09,"#ffe0b8",0,.8,-.66,{r:.03});let R=14;for(let T=0;T<R;T++){let S=-1.22+T*2.44/R;n.in([S+1.22/R,1.62,0],()=>{let L=T%2?w.white:w.red;for(let D of[-1,1])n.box(2.44/R,.06,.96,L,0,.24,D*.42,{r:0,rx:D*.53});n.box(2.44/R,.16,.06,L,0,-.07,.86,{r:0}),n.box(2.44/R,.16,.06,L,0,-.07,-.86,{r:0})})}n.tube([[-1.24,2.1,0],[1.24,2.1,0]],.05,w.yellow,{seg:6,n:1});for(let T of[-1,1])n.plate([[-.84,0],[.84,0],[0,.48]],null,.04,w.red,T*1.22,1.62,0,{ry:mt/2,b:0,back:!0});n.in([-.76,.86,.42,.5],()=>{n.box(.32,.32,.32,w.white,0,0,0,{r:.06});for(let[T,S]of[[-.08,-.08],[.08,.08],[0,0]])n.ball(T,S,.16,[.03,.03,.01],w.blue,6,4);for(let[T,S]of[[-.08,.08],[.08,-.08]])n.ball(T,.16,S,[.03,.01,.03],w.coral,6,4)});for(let T=0;T<3;T++)n.ball(-.34+T*.2,.79,.5-T%2*.14,.095,[w.coral,w.yellow,w.blue][T],9,6);n.in([.48,.71,.42],()=>{n.drum(.2,.04,w.plum,0,0,0,{seg:14}),n.tube([[0,.04,0],[0,.42,0]],.03,w.plum,{seg:6,n:1}),[[.16,w.coral],[.13,w.yellow],[.1,w.mint]].forEach(([T,S],L)=>n.tube(Array.from({length:9},(D,O)=>[Math.cos(O*mt/4)*T,.09+L*.09,Math.sin(O*mt/4)*T]),.042,S,{seg:6,n:14,cap:[0,0]}))});for(let T=0;T<3;T++)for(let S=0;S<3;S++)n.box(.13,.13,.13,[w.blue,w.lime,w.orange,w.pink][(T*2+S)%4],.86+(S-1)*.14,.78+T*.135,.4,{r:.02});l(0,1.4,.5,2,1.1,1.2),u(-.2,-.15,0,{},.05),u(.5,1.35,mt+.2,{kid:1}),u(-.7,1.4,mt-.3,{})});{let R=Ce.free.at,T=[R[0]+1.5,R[1]+1.1,R[2]+.35];n.part=o.findIndex(S=>S[4]==="free"),n.in([T[0],R[1],T[2]-.1,-.3],()=>{for(let S of[-1,1])n.tube([[S*.42,0,0],[0,1.1,-.03]],.05,w.white,{seg:6,n:1})}),n.part=0,t.part("wheel",T,()=>{let S=t.g;for(let L=0;L<8;L++){let D=[[0,0]];for(let O=0;O<=4;O++){let B=(L+O/4)/8*2*mt;D.push([Math.cos(B)*.66,Math.sin(B)*.66])}S.plate(D,null,.08,[w.red,w.yellow,w.blue,w.white,w.teal,w.orange,w.plum,w.pink][L],0,0,0,{b:0,back:!0})}S.tube(Array.from({length:17},(L,D)=>[Math.cos(D*mt/8)*.68,Math.sin(D*mt/8)*.68,0]),.055,w.white,{seg:6,n:32,cap:[0,0]});for(let L=0;L<8;L++)S.ball(Math.cos(L*mt/4)*.68,Math.sin(L*mt/4)*.68,.06,.05,w.yellow,6,4);S.ball(0,0,.05,.12,w.white,10,6)},-.3)}yield,K("contact",()=>{C(0,0,1.9,1.9);let R=w.blue;n.box(1.12,.14,1.12,w.white,0,.05,0,{r:.04});for(let[T,S]of[[-1,-1],[1,-1],[1,1],[-1,1]])n.box(.14,1.52,.14,R,T*.41,.85,S*.41,{r:.04});for(let T=0;T<4;T++)n.in([0,0,0,T*mt/2],()=>{n.box(.78,.4,.07,R,0,.32,.42,{r:.02}),d(ce.win,()=>n.box(.7,.98,.02,"#bfe8ff",0,1.02,.41,{r:0}),.9),n.box(.035,.98,.05,R,0,1.02,.425,{r:0});for(let S of[.86,1.18])n.box(.72,.035,.05,R,0,S,.425,{r:0});n.box(.84,.2,.08,w.white,0,1.62,.43,{r:.025})});n.box(1.12,.14,1.12,R,0,1.8,0,{r:.06}),n.turn([[.5,0],[.42,.12],[.2,.18],[.14,.28]],R,0,1.85,0,{seg:18}),l(0,1,.9,1.8,1,1.1),u(.95,.65,-.5,{phone:1}),x(-1.05,.35,.3,.7,w.yellow)});{let R=Ce.contact.at;t.part("handset",[R[0],R[1]+2.14,R[2]],()=>{let T=t.g;T.tube([[-.52,.2,0],[-.34,.46,0],[0,.54,0],[.34,.46,0],[.52,.2,0]],[.11,.12,.125,.12,.11],w.coral,{seg:9,n:18});for(let S of[-1,1])T.in([S*.54,.13,0,0,0,S*.35],()=>{T.drum(.2,.2,w.coral,0,-.12,0,{seg:16,b:.05}),T.drum(.15,.03,"#ffd2c4",0,-.145,0,{seg:14,b:0})})},Ce.contact.ry)}yield,K("week",()=>{C(-.1,0,3,1.4),n.box(2.5,.08,1,w.cream,0,.02,-.1,{r:.03});for(let R of[-1,1])n.tube([[R*1.05,.05,-.42],[R*1.05,1.18,-.42],[R*1.05,1.32,-.2]],.05,w.navy,{seg:7,n:6});n.box(2.44,.1,1.02,w.teal,0,1.36,-.06,{r:.045}),n.box(2.1,.72,.06,"#c5ebff",0,.68,-.44,{r:.03}),x(-.35,-.18,0,1.1,w.coral),n.box(2,.52,.1,w.white,0,1.68,-.1,{r:.04});for(let R=0;R<7;R++){let T=R<5?.2:.32;(R<5?S=>S():S=>d(ce.lamp,S,.5))(()=>n.box(.2,T,.06,R<5?w.blue:w.lime,-.78+R*.26,1.56+T/2,-.03,{r:.02}))}for(let R of[-1,1])n.box(.07,.3,.07,w.navy,R*.7,1.46,-.1,{r:0});A(1.45,0,.1,.85),l(0,1.2,.3,1.8,.9,0),u(-.55,0,0,{sit:1}),u(.55,.18,.2,{}),u(.95,.05,-.2,{saree:1})}),yield,K("online",()=>{let R=w.plum;C(0,0,3,2.6),n.box(2,1.25,1.5,R,0,.66,-.1,{r:.1}),n.box(2.14,.12,1.64,w.white,0,.05,-.1,{r:.04}),n.in([0,1.24,-.1],()=>{n.plate([[-.95,0],[.95,0],[0,.92]],null,1.5,R,0,0,0,{b:.03,back:!0});for(let T of[-1,1])n.in([T*.52,.52,0,0,0,-T*.77],()=>{for(let S=0;S<6;S++)n.box(1.5,.09,.31,S%2?w.orange:"#ff8a2e",0,.03,(S-2.5)*.31,{r:.035})});n.tube([[0,1.02,-.92],[0,1.02,.92]],.075,w.white,{seg:7,n:1})}),n.box(.26,.66,.26,w.white,.52,2,-.5,{r:.04}),n.plate(He(1.42,.92,.1,0,.24),[He(1.2,.7,.07,0,.35)],.16,w.white,0,0,.68,{b:.03}),d(ce.win,()=>n.plate(He(1.2,.7,.07,0,.35),null,0,"#ffcf8a",0,0,.655,{b:0})),n.box(1.56,.08,.3,w.white,0,.24,.84,{r:.03}),n.in([0,.29,.83],()=>{n.box(.86,.04,.3,w.steel,0,0,.06,{r:.015}),n.in([0,.02,-.06,0,-.2],()=>{n.box(.88,.56,.045,w.navy,0,.29,0,{r:.02}),n.as(ce.screen,()=>n.plate(He(.8,.48,.03,0,.05),null,0,"#4d6bff",0,0,.026,{b:0}),1),[["#ffd9bd","#e3a878",w.dark],["#dfe4ff","#a9693f",w.ink],["#fff0b8","#f0be90",w.dark],["#c9f2de","#8a5636",w.ink]].forEach(([T,S,L],D)=>n.as(ce.screen,()=>{let O=D%2?.19:-.19,B=D>1?.09:.31;n.plate(He(.33,.19,.02,O,B),null,0,T,0,0,.03,{b:0}),n.plate($e(.062,O,B+.1,10),null,0,L,0,0,.032,{b:0}),n.plate($e(.05,O,B+.085,10),null,0,S,0,0,.034,{b:0})},1))})}),h(0,1.42,.66,.36,.36,w.white,{kind:"circle",on:1});for(let T of[-1,1])n.in([T*1,.4,-.1,T*mt/2],()=>h(0,0,0,.46,.56,w.white));m(1.22,0,-.72,.85,1),y(1.15,0,.5,.24),y(-1.1,0,.55,.2),l(0,.6,1.2,2,1.2,1.3),u(.85,1.15,-.6,{do:"wave"})});{let R=Ce.online.at;for(let T=0;T<3;T++)t.part("wifi"+T,[R[0]-.14,R[1]+2.32,R[2]+.1],()=>{let S=t.g;if(!T)S.ball(0,0,0,.1,w.lime,10,7);else{let L=.24*T+.06;S.tube(Array.from({length:7},(D,O)=>{let B=mt/2+(O/6-.5)*1.55;return[Math.cos(B)*L,Math.sin(B)*L,0]}),.065,w.lime,{seg:7,n:14})}})}yield;let ot=(R,T,S,L,D,O,B,ht,Tt,ut)=>c(R,T,S,.62,()=>n.in([R,T,S,L],()=>{C(0,0,D+.9,O+.9),n.box(D,B,O,ht,0,B/2,0,{r:.08});let xt=Math.max(1,Math.round(B/.85));for(let yt=0;yt<xt;yt++)for(let At of D>1.1?[-1,1]:[0]){if(!yt&&At<=0){p(At*D*.24,.01,O/2,.32,.6,Tt);continue}h(At*D*.24,yt*.85+.24,O/2-.005,.3,.42,w.white)}for(let yt of[-1,1])for(let At=0;At<xt;At++)n.in([yt*(D/2-.005),At*.85+.24,0,yt*mt/2],()=>h(0,0,0,.28,.4,w.white));for(let yt=0;yt<xt;yt++)n.in([0,yt*.85+.24,-O/2+.005,mt],()=>h(0,0,0,.3,.4,w.white));ut===0?n.in([0,B,0],()=>{n.plate([[-D/2-.12,0],[D/2+.12,0],[0,D*.52]],null,O+.2,Tt,0,0,0,{b:.04,back:!0})}):ut===1?(n.box(D+.14,.12,O+.14,w.white,0,B+.02,0,{r:.045}),n.box(.4,.34,.4,Tt,D*.2,B+.24,-O*.15,{r:.05}),n.drum(.16,.24,w.navy,D*.2,B+.42,-O*.15,{seg:10}),y(-D*.25,B+.08,O*.2,.15),y(-D*.05,B+.08,O*.25,.12)):ut===2?(n.box(D+.12,.1,O+.12,w.white,0,B+.02,0,{r:.04}),n.grid(16,6,(yt,At)=>{let Zt=yt*2*mt,te=At*mt/2,Kt=Math.min(D,O)*.44;return[Math.sin(Zt)*Math.cos(te)*Kt,B+.06+Math.sin(te)*Kt*1.05,Math.cos(Zt)*Math.cos(te)*Kt]},Tt),n.ball(0,B+.1+Math.min(D,O)*.48,0,.06,w.yellow,6,4)):n.turn([[Math.hypot(D,O)*.62,0],[.1,B*.42],[0,B*.44]],Tt,0,B-.02,0,{seg:4})}));for(let R of[[-3,Ke,-5.55,.1,1,.95,2.5,"#ffd9b8","#e0785a",1],[-1.6,qt+.02,-6.35,.05,1.1,.8,2.6,"#cfe3ff","#5d8ae0",0],[.2,qt+.02,-6.5,0,1.05,.8,3,"#ffe9a8","#e89a3c",2],[1.9,qt+.02,-6.3,-.05,1,.85,2.4,"#ffcbd6","#d96a8c",0],[2.55,Ke,-5.3,-.1,.95,.9,2.9,"#c9efdd","#3fae92",2],[-6.75,qt,-2.15,.35,.8,.8,1.5,"#fff0cf","#e88a4a",0],[6.55,qt,-1.95,-.35,.8,.85,1.7,"#dcd3ff","#8a6fe0",2],[-3.05,qt,3.5,.05,.8,.75,1.45,"#cdeefc","#3f9fd0",0],[-6.75,qt,3.5,.3,.75,.75,1.25,"#ffe0c4","#e0684a",2],[6.9,qt,-4.9,-.5,.75,.75,1.4,"#d6f3c8","#4fae5f",0],[.35,qt,3.75,0,0,0,0,"#fff","#fff",9]])R[9]!==9&&ot(...R);c(6.7,qt,3.35,.8,()=>n.in([6.7,qt,3.35,-.42],()=>{let R="#22a457";C(0,0,2.1,1.8),n.box(1.36,1.12,1,"#f2fff4",0,.58,0,{r:.09}),n.box(1.46,.1,1.1,R,0,1.16,0,{r:.04}),n.box(1.46,.08,1.1,w.white,0,.05,0,{r:.03}),n.plate(He(.66,.56,.06,-.26,.32),null,.05,w.white,0,0,.5,{b:.015}),d(ce.win,()=>n.plate(He(.56,.46,.04,-.26,.37),null,.01,"#c8f3ff",0,0,.53,{b:0}));for(let T=0;T<5;T++)n.box(.07,.1+.04*(T%3),.05,[w.coral,w.yellow,w.blue,w.white,w.pink][T],-.46+T*.1,.44+.02*(T%3),.55,{r:.012});p(.36,.02,.5,.34,.68,R),g(0,1.06,.48,1.36,.34,R,w.white,7),n.box(.05,.05,.3,w.white,-.72,1.5,.5,{r:0}),n.in([-.72,1.5,.72],()=>{n.box(.1,.52,.52,w.white,0,0,0,{r:.045});for(let T of[-1,1])n.in([T*.055,0,0,T*mt/2],()=>d(ce.lamp,()=>n.plate(v(.2,.072),null,.03,"#1fae58",0,0,0,{b:.008}),.55))}),n.in([.12,1.52,-.05,.35,0,1.05],()=>{n.grid(16,6,(T,S)=>{let L=T*2*mt,D=S*mt/2;return[Math.sin(L)*Math.cos(D)*.25,.32+Math.sin(D)*.25,Math.cos(L)*Math.cos(D)*.25]},w.coral),n.turn([[.25,0],[.25,.32]],w.coral,0,0,0,{seg:16}),n.turn([[.25,-.32],[.25,0]],w.white,0,0,0,{seg:16}),n.grid(16,6,(T,S)=>{let L=T*2*mt,D=S*mt/2;return[Math.sin(L)*Math.cos(D)*.25,-.32-Math.sin(D)*.25,Math.cos(L)*Math.cos(D)*.25]},w.white,{flip:!0})}),l(0,.8,.9,1.6,.9,1),u(-.5,.95,.4,{paper:1})}),"pharmacy");for(let[R,T,S]of[[-6.4,-2.2,-1],[-.9,2.4,-1],[3.8,6.5,-1]]){let L=[],D=Math.round((T-R)/.05);for(let B=0;B<=D;B++){let ht=R+(T-R)*B/D,Tt=Mn(ht)+(As+.14)*S,ut=(ht+20)%1.5/1.5,xt=ut<.3?0:ut<.36?(ut-.3)/.06*.09:ut<.42?.09*(1-(ut-.36)/.06):ut<.48?0:ut<.52?-(ut-.48)/.04*.09:ut<.585?-.09+(ut-.52)/.065*.56:ut<.65?.47-(ut-.585)/.065*.62:ut<.69?-.15*(1-(ut-.65)/.04):ut<.78?0:.08*Math.sin((ut-.78)/.22*mt);L.push([ht,qt+.27+xt,Tt])}let O=L.filter((B,ht)=>!ht||ht===L.length-1||Math.abs(L[ht+1][1]-B[1]-(B[1]-L[ht-1][1]))>.004||ht%5===0);c((R+T)/2,qt,Mn((R+T)/2)+.9,.4,()=>{d(ce.beat,()=>n.tube(O,.042,"#ff3f70",{seg:5,n:(O.length-1)*1}));for(let B=R+.15;B<T;B+=.75){let ht=Mn(B)+(As+.14)*S;n.tube([[B,qt-.02,ht],[B,qt+.25,ht]],.014,w.white,{seg:4,n:1,cap:[0,0]})}},"beat");for(let B=R+.9;B<T;B+=1.5)l(B,qt+.3,Mn(B)+.9*S,1,.5,0)}yield;for(let[R,T,S,L,D]of[[-3.05,Ke,-4.35,.95,0],[-3.75,qt,-1.25,.8,1],[3.05,qt,-1,.72,2],[2.75,Ke,-2.55,.8,0],[-6.35,Ke-.68,-4.6,1,2],[6.45,qt,-3.5,1.05,0],[3.1,qt,-6.6,1,1],[-4.2,qt,-6.35,1.1,0],[5.2,qt,-6,.95,2],[-6.75,qt,.5,.85,0],[6.7,qt,.45,.95,1],[-6.45,qt,4.9,.85,1],[.1,qt,3.35,.7,0],[3.55,qt,6.45,.9,0],[-.6,qt,6.95,.75,2],[1.35,qt,6.85,.7,1],[.4,qt,6.75,.55,0],[6.05,qt,5.2,.8,2],[3.2,qt,4.4,.7,1]])m(R,T,S,L,D);for(let[R,T,S]of[[-8.5,-1.8,1],[8.55,-2.2,1.05],[-8.35,4,.95],[-6.2,6.65,1.05],[8.35,4,1],[-5.2,-7.3,1],[4.9,-7.6,.95],[-3.9,7.95,.8],[2.6,8.45,.95]])f(R,.24,T,S);for(let R=0;R<44;R++){let T=bn()*2*mt,S=bn()<.6?.93:.985,L=Math.sin(T)*Ro*S*(S<.95?.94:1.09),D=_i+Math.cos(T)*xr*(S<.95?.87:1.085);if(Math.abs(D-Mn(L))<1.4)continue;let O=qt-.01;if(bn()<.55)y(L,O,D,Fi(.12,.2));else for(let B=0;B<3;B++)n.as(ce.leaf,()=>n.ball(L+Fi(-.16,.16),O+.07,D+Fi(-.16,.16),.07,Ts([w.pink,w.yellow,w.white,w.coral]),6,4))}for(let[R,T]of[[-2.35,2.85],[-.7,2.85],[2.3,2.75],[4,2.75],[-2.5,.98],[-.75,.98],[2.3,.98],[3.95,.6],[-.35,5.2],[2.35,6.35]])A(R,qt,T,.82);for(let R=0;R<14;R++){let T=kn((R+.5)/14),S=1.092;Math.abs(T[2]-Mn(T[0]))<1.2||A(T[0]*S,qt-.02,_i+(T[2]-_i)*S,.8)}for(let[R,T,S]of[[-9.9,5.6,.5],[-10.4,5.1,.3],[9.7,-4.7,.45],[2.9,10.2,.4],[3.4,10.5,.26]])n.ball(R,-.08,T,[S,S*.62,S*.8],"#b9a9d6",8,5);n.in([-9.6,-.1,6.1],()=>{n.drum(.52,.3,"#b9a9d6",0,0,0,{seg:12});for(let R=0;R<4;R++)n.turn([[.3-R*.035,0],[.265-R*.035,.36]],R%2?w.white:w.red,0,.28+R*.36,0,{seg:14});n.drum(.26,.07,w.navy,0,1.72,0,{seg:14}),d(ce.lamp,()=>n.drum(.14,.24,"#fff0b0",0,1.78,0,{seg:10})),n.turn([[.22,0],[.05,.2],[0,.24]],w.red,0,2.02,0,{seg:12}),l(0,1.9,0,2.2,1,1.6)});let Mt=(R,T,S=12,L=.35)=>c((R[0]+T[0])/2,qt,(R[2]+T[2])/2,.7,()=>{let D=O=>[R[0]+(T[0]-R[0])*O,R[1]+(T[1]-R[1])*O-L*4*O*(1-O),R[2]+(T[2]-R[2])*O];n.tube([0,.25,.5,.75,1].map(D),.012,w.navy,{seg:4,n:10,cap:[0,0]});for(let O=0;O<S;O++){let B=D((O+.5)/S);d(ce.lamp,()=>n.ball(B[0],B[1]-.05,B[2],.055,[w.yellow,"#fff3d2",w.coral,w.mint][O%4],6,4))}});Mt([-3.68,qt+1.55,4.9],[-2.6,qt+1.45,4.7],7),Mt([-.5,qt+1.45,4.6],[.45,qt+1.6,4.8],7),Mt([-2.35,qt+.95,2.85],[-.7,qt+.95,2.85],9,.18),Mt([2.3,qt+.95,2.75],[4,qt+.95,2.75],9,.18),yield;let St=(R,T,S,L)=>{for(let D of[-1,1])for(let O of S)R.in([D*T,L,O,0,0,mt/2],()=>{R.drum(L,.13,w.ink,0,-.065,0,{seg:12,b:.03}),R.drum(L*.5,.15,w.steel,0,-.075,0,{seg:10,b:.02})})};t.part("bus",null,()=>{let R=t.g;R.box(.78,.82,2,w.red,0,.62,0,{r:.13}),R.box(.72,.09,1.86,w.white,0,1.05,0,{r:.04});for(let T of[-1,1]){for(let S=0;S<5;S++)R.as(ce.win,()=>R.box(.02,.28,.28,w.glass,T*.392,.76,-.76+S*.37,{r:0}),1);R.box(.02,.08,1.82,w.yellow,T*.392,.5,0,{r:0})}for(let T of[1,-1]){R.as(ce.win,()=>R.box(.6,.36,.02,w.glass,0,.74,T*1,{r:0}),1);for(let S of[-1,1])R.as(ce.lamp,()=>R.ball(S*.26,.42,T*1,[.07,.07,.03],T>0?"#fff3c4":"#ff5a4a",7,5),1)}St(R,.33,[-.62,.62],.19)}),t.part("auto",null,()=>{let R=t.g;R.box(.56,.32,.86,w.teal,0,.32,-.04,{r:.07}),R.box(.5,.2,.32,w.teal,0,.3,.42,{r:.08});for(let[T,S]of[[-1,-.4],[1,-.4],[-1,.3],[1,.3]])R.tube([[T*.25,.44,S],[T*.24,.86,S*.9]],.024,w.ink,{seg:5,n:1});R.box(.6,.1,.88,w.yellow,0,.9,-.06,{r:.05}),R.box(.54,.34,.06,w.yellow,0,.66,-.42,{r:.025}),R.as(ce.lamp,()=>R.ball(0,.36,.6,.055,"#fff3c4",7,5),1),R.ball(0,.62,.08,.11,"#b9774a",8,6),R.box(.2,.2,.14,w.white,0,.46,.06,{r:.05}),St(R,.24,[-.28],.13),R.in([0,.12,.44,0,0,mt/2],()=>R.drum(.12,.1,w.ink,0,-.05,0,{seg:12,b:.02}))});let ne=(R,T)=>()=>{let S=t.g,L=(D,O,B)=>{let ht=B*2*mt,Tt=Math.cos(ht);return[Math.sin(ht)*.3*D*(1-.35*Math.max(0,Tt)**3),O+.1*Math.abs(Tt)**3*(O>0?1:0),Tt*.72*(.55+.45*D)]};S.grid(18,3,(D,O)=>L(.55+.45*O,-.06+O*.3,D),R),S.grid(18,1,(D,O)=>L(O?.86:1,.24,D),w.white),S.grid(18,2,(D,O)=>L(.86*(1-O),.24-.1*Math.min(1,O*2),D),"#e0a468"),S.tube([[0,.1,.05],[0,1.25,.05]],.025,w.white,{seg:5,n:1});for(let D of[0,1]){S.plate([[.03,.3],[.03,1.2],[.03,.3]].slice(0,0).concat([[.05,.32],[.62,.36],[.05,1.2]]),null,.02,T,0,0,.05,{b:0,back:!0,ry:mt/2});break}S.plate([[-.05,.36],[-.05,1.05],[-.42,.4]],null,.02,w.white,0,0,.05,{b:0,back:!0,ry:mt/2})};t.part("boat0",null,ne(w.coral,w.yellow)),t.part("boat1",null,ne(w.blue,w.pink)),[[w.red,w.yellow],[w.blue,w.white],[w.lime,w.teal],[w.pink,w.orange]].forEach(([R,T],S)=>t.part("kite"+S,null,()=>{let L=t.g;L.plate([[0,-.5],[.4,0],[0,.36]],null,.03,R,0,0,0,{b:0,back:!0}),L.plate([[0,-.5],[0,.36],[-.4,0]],null,.03,T,0,0,0,{b:0,back:!0});for(let D=0;D<3;D++)L.ball(Math.sin(D*2)*.07,-.62-D*.19,0,[.09,.05,.02],D%2?R:T,6,4)}));for(let R=0;R<3;R++)t.part("cloud"+R,null,()=>{for(let[T,S,L]of[[0,0,.62],[.62,-.1,.46],[-.62,-.08,.5],[.2,.28,.44],[1.05,-.2,.28],[-1.05,-.2,.3]])t.g.ball(T,S,0,[L,L*.78,L*.72],"#ffffff",12,8)});if(e){yield;let R=r.length;e(n,i,t);for(let T of r.slice(R))T.extra=1}return{lamps:s,spots:r,blob:a,objs:o}}var fc=[[[-1.5,.72],[-1.55,1.2],[-1.55,2],[-1.55,2.8],[-2.7,3.6],[-2.85,4.9],[-1.4,5.7],[1.2,6.05],[2.95,5.6],[3.15,4],[3.1,3],[3.1,2],[3,.8],[1.6,.72],[0,.72]],[[-4.7,5.95],[-3.9,5.4],[-2.8,5.02],[-1.5,5.75],[1.2,6.05],[3,5.75],[4.7,5.35],[3.1,5.85],[1.2,6.12],[-1.5,5.85],[-2.8,5.12],[-3.95,5.5]],[[-3.7,.6],[-2.8,.62],[-1.2,.66],[1.2,.64],[2.8,.6],[3.3,.2],[2.7,.72],[1.2,.78],[-1.2,.8],[-2.8,.78]]],cu=(n,t)=>{for(let e of[-1.55,3.1])if(Math.abs(n-e)<.55){let i=(t-Mn(e))/1.35;if(Math.abs(i)<1)return qt+.04+.42*(1-i*i)}return qt+.04};var be={short:1,long:2,bun:3,curls:4,scarf:5,turban:6,saree:7,coat:8,bag:9,book:10,phone:11,paper:12,trousers:13,glasses:14,beard:15,steth:16,clip:17,cap:18};function rg(){let n=new Ni,t=n.box.bind(n),e={skin:1,top:2,leg:3,hair:4},i=(l,u,d)=>{n.part=l+u*8,n.g=d/8},s="#ffffff",r=Je.q>1?.045:0;if(n.box=(l,u,d,h,p,g,y,m={})=>t(l,u,d,h,p,g,y,(m.r??0)>=.06||Je.q>1?m:{...m,r:0}),Je.q===1){let l=n.tube.bind(n);n.tube=(u,d,h,p={})=>l(u,d,h,{...p,cp:1,n:Math.min(p.n??9,10)})}let a=n.ball.bind(n);n.ball=(l,u,d,h,p,g,y)=>Je.q>1?a(l,u,d,h,p,g,y):a(l,u,d,h,p,Math.min(g,6),Math.min(y,4));for(let l of[-1,1])i(l<0?1:2,0,e.leg),n.box(.17,.19,.19,s,l*.1,.275,0,{r}),n.shin=1,n.box(.165,.2,.185,s,l*.1,.14,0,{r}),i(l<0?1:2,0,0),n.box(.17,.09,.25,"#3a2a3a",l*.1,.045,.03,{r:.03}),n.shin=0;i(0,0,e.top),n.box(.43,.42,.27,s,0,.56,0,{r:.075}),i(0,be.saree,e.leg),n.turn([[.24,.06],[.2,.4],[.17,.5]],s,0,0,0,{seg:10}),n.tube([[-.19,.44,.13],[0,.6,.17],[.17,.77,.06],[.16,.6,-.15]],[[.07,.03],[.08,.03],[.07,.03],[.09,.03]],s,{seg:6,n:9}),i(0,be.coat,0);for(let l of[-1,1])n.box(.17,.56,.31,s,l*.145,.5,0,{r:Je.q>1?.06:0});n.box(.44,.56,.08,s,0,.5,-.125,{r:.03}),i(0,be.bag,0),n.box(.3,.32,.15,"#1f35e0",0,.57,-.2,{r:.05}),n.box(.2,.13,.05,"#4d63ff",0,.5,-.285,{r:.02}),i(0,be.steth,0),n.tube([[-.1,.78,-.08],[-.15,.74,.09],[-.09,.56,.165],[.06,.55,.165],[.14,.74,.09],[.1,.78,-.08]],.018,"#1b2360",Je.q>1?{seg:5,n:14}:{seg:3,n:8,cap:[0,0]}),Je.q>1?n.in([0,.5,.15,0,mt/2],()=>n.drum(.045,.03,"#c9d2e4",0,0,0,{seg:9})):n.box(.08,.08,.03,"#c9d2e4",0,.5,.165,{r:0}),i(4,be.clip,0),n.box(.24,.3,.02,"#a9663c",.2,.42,.14,{r:0,rx:-.5}),n.box(.2,.25,.022,"#fffaf0",.2,.415,.15,{r:0,rx:-.5});for(let l=0;l<3;l++)n.box(.13,.014,.022,"#8e9ac8",.2,.47-l*.045,.176-l*-.0245,{r:0,rx:-.5});for(let l of[-1,1])i(l<0?3:4,0,e.top),n.box(.13,.24,.17,s,l*.285,.65,0,{r:.06}),i(l<0?3:4,0,e.skin),n.box(.115,.2,.14,s,l*.285,.46,0,{r:.05}),i(l<0?3:4,be.coat,0),n.box(.145,.3,.185,s,l*.287,.62,0,{r:.055});i(4,be.book,0),n.box(.05,.24,.18,"#ff6b4f",.3,.38,.1,{r:.015}),i(4,be.phone,0),n.box(.04,.15,.08,"#10131f",.29,.36,.07,{r:.012}),i(4,be.paper,0),n.box(.3,.22,.02,"#fffaf0",.27,.32,.08,{r:0}),n.box(.18,.03,.022,"#1f35e0",.27,.37,.082,{r:0}),i(5,0,e.skin),n.box(.42,.38,.38,s,0,1,0,{r:.115});for(let l of[-1,1])n.ball(l*.215,.985,0,[.035,.055,.045],s,6,4);i(5,0,0);for(let l of[-1,1])n.ball(l*.085,1,.19,[.027,.04,.012],"#10131f",7,5);n.tube([[-.055,.915,.19],[0,.895,.195],[.055,.915,.19]],.011,"#7a2a20",{seg:4,n:5});let o=(l=0)=>n.box(.46,.18,.43,s,0,1.14+l,-.01,{r:.085});i(5,be.short,e.hair),o(),n.box(.45,.24,.12,s,0,1.05,-.16,{r:.05}),i(5,be.long,e.hair),o(),n.box(.46,.5,.14,s,0,.93,-.17,{r:.065});for(let l of[-1,1])n.box(.08,.34,.2,s,l*.215,.98,-.02,{r:.035});i(5,be.bun,e.hair),o(),n.box(.45,.28,.12,s,0,1.03,-.16,{r:.05}),n.ball(0,1.16,-.27,.12,s,9,6),i(5,be.curls,e.hair);let c=Je.q>1?9:6;for(let l=0;l<c;l++){let u=l/c*2*mt;n.ball(Math.sin(u)*.17,1.16+l%2*.03,Math.cos(u)*.15-.03,.115*(Je.q>1?1:1.2),s,Je.q>1?6:5,Je.q>1?4:3)}n.ball(0,1.24,-.02,.15,s,6,4),n.box(.44,.2,.1,s,0,1.04,-.17,{r:.05}),i(5,be.scarf,e.hair),n.box(.49,.24,.46,s,0,1.12,-.02,{r:.11}),n.box(.47,.42,.2,s,0,.96,-.15,{r:.09}),n.box(.38,.12,.36,s,0,.8,0,{r:.05});for(let l of[-1,1])n.box(.08,.4,.36,s,l*.21,.98,-.01,{r:.035});i(5,be.turban,e.hair),n.turn([[.2,0],[.27,.05],[.28,.13],[.2,.22],[0,.26]],s,0,1.08,-.01,{seg:14}),i(5,be.glasses,0);for(let l of[-1,1])n.tube(Array.from({length:7},(u,d)=>[l*.09+Math.cos(d*mt/3)*.068,1+Math.sin(d*mt/3)*.062,.205]),.012,"#1b2360",{seg:4,n:12,cap:[0,0]});return i(5,be.beard,0),n.box(.38,.14,.16,"#2b1d18",0,.86,.115,{r:.055}),Je.q>1&&(i(5,be.cap,0),n.box(.4,.12,.4,"#1b2360",0,1.24,-.01,{r:0}),n.in([0,1.32,-.01,.5,.05],()=>n.box(.58,.035,.58,"#1f35e0",0,0,0,{r:0})),n.tube([[.02,1.35,0],[.24,1.34,.12],[.27,1.16,.14]],.014,"#ffc531",{seg:4,n:5}),n.box(.05,.09,.05,"#ffc531",.27,1.11,.14,{r:0})),n.build()}var ag=["#f6cda2","#e3a878","#c98a5a","#a06a42","#7e4f31"],hu=["#1d1714","#2b1d18","#4a2b1c"],vr=["#ff6b4f","#1f8fff","#ffc531","#12a594","#8a5cf0","#ff7fa8","#43b75f","#ffffff","#f0412f","#ff9a3c"],og=["#27367e","#3f4a78","#fff1da","#5b3a2a","#1b6e78"];function uu(n){let t=n.length,e=rg(),i=new Ei;i.index=e.index;for(let h of["position","normal","aC","aL","aP"])i.setAttribute(h,e.attributes[h]);i.instanceCount=t;let s=(h,p,g=Float32Array,y=!1)=>{let m=new ri(new g(t*p),p,y);return i.setAttribute(h,m),m},r=s("iP",4),a=s("iA",4),o=s("iK",1),c=[1,2,3,4].map(h=>s("i"+h,4,Uint8Array,!0));r.setUsage(Pi),a.setUsage(Pi);let l=5,u=()=>(l=l*16807%2147483647)/2147483647,d=(h,p,g)=>{let y=parseInt(g.slice(1),16);h.setXYZW(p,(y>>16)/255,(y>>8&255)/255,(y&255)/255,1)};return u(),n.forEach((h,p)=>{let g=Math.floor(u()*6),y=h.old,m=h.look?be[h.look]:h.saree?be.bun:g===4&&!h.coat?be.scarf:g===5?be.turban:[be.short,be.long,be.bun,be.curls][g%4],f=1<<m;(m===be.turban||m===be.short&&u()<.3)&&(f|=1<<be.beard);for(let x of["saree","coat","book","phone","paper"])h[x]&&(f|=1<<be[x]);(u()<.3||h.old)&&(f|=1<<be.glasses),!h.coat&&!h.saree&&u()<.45&&(f|=1<<be.bag),h.look&&(f&=-49280,f|=1<<be[h.look],h.beard&&(f|=32768),h.glasses&&(f|=16384),h.sit&&(f&=-513)),(h.coat||h.steth||h.sit)&&(f&=-513),h.steth&&(f|=65536),h.clip&&(f|=1<<17),h.cap&&(f|=1<<18),o.setX(p,f);let A=vr[(p*3+Math.floor(u()*3))%vr.length];d(c[0],p,h.skin||ag[Math.floor(u()*5)]),d(c[1],p,h.top||A),d(c[2],p,h.leg?h.leg:h.saree?vr[(p*5+2)%7]:og[Math.floor(u()*5)]),d(c[3],p,h.hair?h.hair:h.look&&!["scarf","turban"].includes(h.look)?hu[Math.floor(u()*3)]:m===be.scarf||m===be.turban?vr[(p*7+3)%vr.length]:y?"#dcd8d6":hu[Math.floor(u()*3)]),h.i=p,h.size=(h.scale??(h.kid?.5:.68))*(h.saree&&y?.94:1)*(.95+u()*.12)}),{g:i,pos:r,an:a,list:n}}var lg=26*mt/180,Oi=Math.tan(lg/2),fu=32,yr={morning:{sun:[-8,5.2,6.5],sc:"#ffcf96",sk:2.5,sky:"#d6e4ff",gr:"#ffc9a4",hk:1.75,night:0,deep:"#2f7ff0",shal:"#8fe6e8",rim:"#ffd9a8"},day:{sun:[-6,10.5,6.5],sc:"#fff1d6",sk:2.55,sky:"#dcecff",gr:"#ffd0a8",hk:1.8,night:0,deep:"#1f74f0",shal:"#6fe6e6",rim:"#ffffff"},evening:{sun:[-8.5,3.4,2.6],sc:"#ff8f66",sk:.8,sky:"#5a6af2",gr:"#6a3f96",hk:.98,night:1,deep:"#16207a",shal:"#2f49c4",rim:"#ff9f88"}};async function uv(n,{onPick:t,onSlow:e,onLost:i,onFrame:s,onTouch:r,calm:a=!1,time:o="day",set:c=null,extra:l=null,dpr:u=Math.min(devicePixelRatio||1,2),shadow:d=2048,light:h=!1,keep:p=!1}={}){let g=new To({canvas:n,antialias:!0,alpha:!0,preserveDrawingBuffer:p,powerPreference:"high-performance"});g.setPixelRatio(u),g.shadowMap.enabled=!0,g.shadowMap.type=Ci,g.shadowMap.autoUpdate=!1,g.setClearColor(0,0);let y=new ii,m=new Ai,f=new ir,A=new ps;y.add(f,A,A.target),A.castShadow=!0,A.shadow.mapSize.set(d,d),Object.assign(A.shadow.camera,{left:-12.5,right:12.5,top:12,bottom:-11,near:2,far:52}),A.shadow.bias=-7e-4,A.shadow.normalBias=.035,A.shadow.radius=2.6,A.target.position.set(0,1,.5);let x={mode:null,raf:0,now:0,last:0,vis:!0,frames:0,idle:0,slow:16,step:0,spin:0,spinTo:0,tris:0,time:o,live:0,times:[],shadowIn:2,quiet:!1,passes:0},b={uNight:{value:0},uT:{value:0},uAO:{value:null},uAW:{value:0},uRim:{value:new re},uM:{value:Array.from({length:fu},()=>new xe)},uDeep:{value:new re},uShal:{value:new re},uSun:{value:new tt},uSc:{value:new re},uO:{value:null},uW:{value:new Ee(a?0:1,0,0,0)}},E=`#include <common>
   attribute vec4 aC,aL;attribute float aP;uniform sampler2D uO;uniform float uT,uAW;uniform vec4 uW;uniform sampler2D uAO;varying vec4 vC,vL;varying vec3 vW,vN2;varying float vAO;
   #ifdef MOVE
   uniform mat4 uM[${fu}];
   #endif
   #ifdef FOLK
   attribute vec4 iP,iA,i1,i2,i3,i4;attribute float iK;
   vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
   #endif`,C=`vec3 objectNormal=normal.xyz;vec3 P=position;vec4 C=aC;vL=aL;vAO=1.;
   #ifdef STILL
   int kk=int(aC.a+.5);if(kk==7){float w=sin(uT*1.3+P.x*2.1+P.z*1.7)*.018*uW.x;P.x+=w*P.y*.35;P.z+=w*.4;}if(kk==6){float a=clamp(length(P.xz-floor(P.xz)),0.,1.);float f=aL.x;}
   if(aP>.5){vec4 o=texelFetch(uO,ivec2(int(aP+.5),0),0);P=o.xyz+(P-o.xyz)*o.w;}
   if(uAW>0.){ivec2 z=textureSize(uAO,0);vec4 q=texelFetch(uAO,ivec2(gl_VertexID%z.x,gl_VertexID/z.x),0);vAO=mix(1.,q.r/max(q.g,.08),uAW);}
   #endif
   #ifdef MOVE
   {mat4 M=uM[int(aP+.5)];P=(M*vec4(P,1.)).xyz;objectNormal=mat3(M)*objectNormal;}
   #endif
   #ifdef FOLK
   {float q=aP+.5,look=floor(q/8.),part=floor(mod(q,8.));int slot=int(aL.y*8.+.5);int m=int(iK+.5);bool on=look<.5||((m>>int(look))&1)==1;if(((m>>7)&1)==1&&(part==1.||part==2.)&&look<.5&&P.y>.09)on=on;vec3 N=objectNormal;
    float ph=iA.x,am=iA.y,hail=floor(iA.z),sit=iA.w>9.5?1.:0.;float s=part==1.||part==4.?1.:-1.;if(part==1.||part==2.){float a=sin(ph)*s*.62*am-sit*1.5708;if(sit>.5&&aL.w>.5)P+=vec3(0.,.17,.17);else{P.y-=.37;P=rx(P,a);N=rx(N,a);P.y+=.37;}}
    if(part==3.||part==4.){float sd=part==4.?1.:-1.;P-=vec3(sd*.28,.74,0.);float a=sin(ph)*s*.6*am-sit*.6;float z=0.;if(part==4.&&hail>0.5&&hail<1.5){z=2.55+sin(uT*7.)*.3*uW.x;a=-.15;}if(hail>1.5){z=sd*2.75;a=-.1;}if(part==4.&&((m>>11)&1)==1){a=-2.2;z=.25;}if(part==4.&&((m>>17)&1)==1){a=-.35;z=-.1;}P=rx(P,a);N=rx(N,a);P=rz(P,z);N=rz(N,z);P+=vec3(sd*.28,.74,0.);}
    if(part==5.){float t=sin(uT*.7+iP.x*3.)*.22*uW.x*(1.-am);P=ry(P,t);N=ry(N,t);}
    P.y+=abs(cos(ph))*.045*am;P*=on?mod(iA.w,10.):0.;P=ry(P,iP.w);N=ry(N,iP.w);P+=iP.xyz;objectNormal=N;if(slot==1)C.rgb=i1.rgb*255.;if(slot==2)C.rgb=i2.rgb*255.;if(slot==3)C.rgb=i3.rgb*255.;if(slot==4)C.rgb=i4.rgb*255.;C.a=0.;vL=vec4(0.);}
   #endif
   vC=vec4(pow(C.rgb/255.,vec3(2.2)),C.a);`,V=F=>{let Z=new tr;return Z.defines={[F]:1},Z.customProgramCacheKey=()=>F,Z.onBeforeCompile=st=>{Object.assign(st.uniforms,b),st.vertexShader=st.vertexShader.replace("#include <common>",E).replace("#include <beginnormal_vertex>",C).replace("#include <begin_vertex>","vec3 transformed=P;").replace("#include <project_vertex>",`#include <project_vertex>
vW=(modelMatrix*vec4(transformed,1.)).xyz;vN2=objectNormal;`),st.fragmentShader=st.fragmentShader.replace("#include <common>",`#include <common>
   varying vec4 vC,vL;varying vec3 vW,vN2;varying float vAO;uniform float uNight,uT;uniform vec3 uRim,uSun,uSc;uniform vec4 uW;float hs(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}`).replace("#include <color_fragment>",`int kd=int(vC.a+.5);vec3 base=vC.rgb;float fw=fwidth(vW.x)+fwidth(vW.z);if(kd==3&&vN2.y>.8){float a=smoothstep(-.08,.08,sin((vW.x+vW.z*.35)*3.1));base*=mix(1.,.955+.07*a,1.-smoothstep(.2,.6,fw));}
   if(kd==4&&vN2.y>.8){vec2 q=vW.xz*3.1;q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float e=max(f.x,f.y),w=fwidth(q.x)+fwidth(q.y);base*=1.-.12*smoothstep(.44-w,.47+w*.2,e)*(1.-smoothstep(.3,.9,w));base*=.98+.05*hs(floor(q));}
   if(kd==5){float a=sin(vW.y*13.+uT*7.*uW.x+sin(vW.x*21.)*1.4);base=mix(vec3(.30,.72,.95),vec3(1.),smoothstep(.1,.7,a)*.75+.15);}diffuseColor.rgb=base;`).replace("#include <aomap_fragment>","float ao=clamp(vAO*1.12,0.,1.);ao=mix(.36,1.,ao);vec3 tint=mix(vec3(ao*.92,ao*.86,ao),vec3(1.),ao);reflectedLight.indirectDiffuse*=tint*ao;reflectedLight.directDiffuse*=mix(.72,1.,ao);").replace("#include <opaque_fragment>",`vec3 nn=normalize(vN2),vv=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(nn,vv),0.),3.);outgoingLight+=uRim*fr*.16*(base*.7+.3)*ao;vec3 hv=normalize(uSun+vv);if(kd!=3&&kd!=4&&kd!=9)outgoingLight+=uSc*pow(max(dot(nn,hv),0.),34.)*.10*ao;
   outgoingLight+=base*vec3(1.,.93,.80)*vL.x*vL.x*.75*(1.-uNight)*(1.-.75*ao);outgoingLight+=base*vec3(1.,.62,.30)*vL.x*vL.x*1.75*uNight;
   #ifndef STILL
   outgoingLight+=base*vec3(1.,.72,.5)*uNight*.42*(.55+.45*max(nn.z,0.));
   #endif

   if(kd==1){float on=vL.y,fl=smoothstep(.0,.25,uNight*1.6-vL.z*.6);vec3 g=mix(vec3(1.,.27,.03),vec3(1.,.50,.11),vL.z)*1.1;outgoingLight=mix(outgoingLight+base*.10,g,on*fl*.94);outgoingLight+=vec3(.20)*fr;}
   if(kd==2){float fl=uNight;outgoingLight=mix(outgoingLight+base*.12,mix(base,vec3(1.,.86,.55),.25)*1.22,clamp(fl*(.55+vL.y),0.,1.));}if(kd==11)outgoingLight=base*mix(vec3(1.04),vec3(.17,.17,.52),uNight);if(kd==10){float q=pow(max(0.,sin(vW.x*1.05-uT*1.9*uW.x)),14.);outgoingLight=mix(outgoingLight,vec3(1.,.16,.30)*1.05,.55+.35*uNight)+vec3(1.,.55,.6)*q*.8;}if(kd==8)outgoingLight=mix(outgoingLight,base*1.05,.75);
   #include <opaque_fragment>`)},Z},v={STILL:V("STILL"),MOVE:V("MOVE"),FOLK:V("FOLK")};v.MOVE.side=sn;let P=performance.now(),k=async()=>{performance.now()-P>9&&(await new Promise(F=>{let Z=new MessageChannel;Z.port1.onmessage=()=>{Z.port1.close(),F()},Z.port2.postMessage(0)}),P=performance.now())},G=new Ni,q={g:new Ni,n:0,parts:{},part(F,Z,st,dt=0){let _t=q.n++;return q.g.part=_t,st(),q.parts[F]={i:_t,at:Z,ry:dt},_t}},et=(c||lu)(G,q,l),N;for(;!(N=et.next()).done;)await k();let{lamps:z,spots:Y,blob:U,objs:$}=N.value,W=$.length,K=new Float32Array(256*4),ot=new ls(K,256,1,un,cn),Mt=new Float32Array(W).fill(1),St=new Float32Array(W).fill(1);$.forEach((F,Z)=>{K.set([F[0],F[1],F[2],1],Z*4)}),ot.needsUpdate=!0,b.uO.value=ot;let ne={page:"syllabus",hour:"certificate",minute:"certificate",chest:"doctors",swing:"parents",ticket:"fees",mark:"questions",wheel:"free",handset:"contact",wifi0:"online",wifi1:"online",wifi2:"online"},R=F=>$.findIndex(Z=>Z[4]===F);{let F=G.l,Z=G.p,st=G.n;for(let[dt,_t,j,at,zt]of z){let bt=at*1.9,Pt=bt*bt;for(let Wt=0,ee=Z.length/3;Wt<ee;Wt++){let Qt=dt-Z[Wt*3],It=j-Z[Wt*3+2];if(Qt>bt||Qt<-bt||It>bt||It<-bt)continue;let Gt=_t-Z[Wt*3+1],_e=Qt*Qt+Gt*Gt+It*It;if(_e>Pt)continue;let ue=Math.sqrt(_e)+.001,Oe=.35+.65*Math.max(0,(st[Wt*3]*Qt+st[Wt*3+1]*Gt+st[Wt*3+2]*It)/ue),ke=zt*Oe*Math.pow(1-ue/bt,2)*1;F[Wt*4]=Math.min(255,Math.sqrt((F[Wt*4]/255)**2+ke*.8)*255)}await k()}}let T=G.build();T.boundingSphere=new Yn(new tt,40);let S=new Ue(T,v.STILL);S.castShadow=S.receiveShadow=!0;{let F=new Ti;F.onBeforeCompile=Z=>{Z.uniforms.uO=b.uO,Z.vertexShader=Z.vertexShader.replace("#include <common>",`#include <common>
attribute float aP;uniform sampler2D uO;`).replace("#include <begin_vertex>","vec3 transformed=position;if(aP>.5){vec4 o=texelFetch(uO,ivec2(int(aP+.5),0),0);transformed=o.xyz+(transformed-o.xyz)*o.w;}")},S.customDepthMaterial=F}S.frustumCulled=!1,y.add(S);let L=q.g.build(),D=new Ue(L,v.MOVE);D.receiveShadow=!0,D.frustumCulled=!1,y.add(D),x.tris=(G.i.length+q.g.i.length)/3,await k();let O=[];if(!c){fc.forEach((F,Z)=>{let st=[7,6,5][Z];for(let dt=0;dt<st;dt++)O.push({walk:Z,t:(dt+.35*(dt%2))/st,v:.42+dt*7%5*.05,side:(dt*5%3-1)*.13,dir:1,saree:dt%5===3,kid:dt%6===5})});for(let F=0;F<8;F++)O.push({ramp:F%2?1:-1,t:F/8,v:.35,side:0})}let B=uu([...Y,...O]),ht=new Ue(B.g,v.FOLK);ht.receiveShadow=!0,ht.frustumCulled=!1,y.add(ht),x.tris+=B.g.index.count/3*B.list.length;let Tt=fc.map(F=>{let Z=[...F,F[0],F[1],F[2]],st=F.length,dt=at=>{let zt=(at%1+1)%1*st,bt=Math.floor(zt),Pt=zt-bt,Wt=Z[(bt-1+st)%st],ee=Z[bt%st],Qt=Z[(bt+1)%st],It=Z[(bt+2)%st],Gt=_e=>.5*(2*ee[_e]+(Qt[_e]-Wt[_e])*Pt+(2*Wt[_e]-5*ee[_e]+4*Qt[_e]-It[_e])*Pt*Pt+(3*ee[_e]-Wt[_e]-3*Qt[_e]+It[_e])*Pt*Pt*Pt);return[Gt(0),Gt(1)]},_t=0,j=dt(0);for(let at=1;at<=80;at++){let zt=dt(at/80);_t+=Math.hypot(zt[0]-j[0],zt[1]-j[1]),j=zt}return{f:dt,L:_t}}),ut=U.length,xt=B.list.length+8,yt=new Ei;yt.setAttribute("position",new Ae(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3)),yt.setIndex([0,2,1,0,3,2]);let At=new ri(new Float32Array((ut+xt)*4),4),Zt=new ri(new Float32Array((ut+xt)*3),3);At.setUsage(Pi),yt.setAttribute("iP",At),yt.setAttribute("iS",Zt),yt.instanceCount=ut+xt,U.forEach(([F,Z,st,dt,_t,j,at],zt)=>{At.setXYZW(zt,F,Z,st,at),Zt.setXYZ(zt,dt/2,_t/2,j)});for(let F=0;F<xt;F++)Zt.setXYZ(ut+F,.2,.17,.5);let te=new Ue(yt,new Fe({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-8,uniforms:{uNight:b.uNight},vertexShader:"attribute vec4 iP;attribute vec3 iS;varying vec2 u;varying float a;void main(){u=position.xz;a=iS.z;vec2 p=position.xz*iS.xy;float c=cos(iP.w),s=sin(iP.w);gl_Position=projectionMatrix*viewMatrix*vec4(iP.x+p.x*c+p.y*s,iP.y+.012,iP.z+p.y*c-p.x*s,1.);}",fragmentShader:"varying vec2 u;varying float a;uniform float uNight;void main(){vec2 q=abs(u);float d=pow(pow(q.x,3.)+pow(q.y,3.),1./3.);gl_FragColor=vec4(.10,.07,.22,a*pow(1.-smoothstep(.1,1.,d),1.5));}"}));te.frustumCulled=!1,te.renderOrder=1,y.add(te);let Kt=new Ue(new ze,new Fe({transparent:!0,depthWrite:!1,uniforms:{...b},vertexShader:"varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 w;uniform vec3 uDeep,uShal,uSun,uSc;uniform float uT,uNight;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float shore(vec2 p){float a=atan(p.y/8.95,p.x/9.15);vec2 r=vec2(9.15*(1.+.022*sin(3.*a+.6)+.014*sin(5.*a+2.)),8.95*(1.+.02*sin(3.*a+.6)+.016*sin(4.*a+1.)));float l=length(p),k=length(p/r);return l*(1.-1./max(k,.001));}
  void main(){vec2 p=w.xz;float d=shore(p),i=length(p-vec2(${en[0]},${en[1]}))-${en[2]},o=min(d,i);float rv=abs(p.y-(1.75+.42*sin(p.x*.55+.7)))-${As};float inl=d<0.&&i>0.?1.:0.;float e=inl>.5?max(-rv,0.)*1.0:max(o,0.);float n=ns(p*1.3+uT*.12),m=ns(p*vec2(2.2,5.)+vec2(uT*.25,-uT*.1));
  vec3 c=mix(uShal,uDeep,smoothstep(.0,2.6,e+n*.5-.2));if(inl>.5)c=mix(uShal,uDeep,.28+.2*n);float r1=smoothstep(.11,.0,abs(e-.12-.05*sin(uT*.8+n*5.))),r2=smoothstep(.055,.0,abs(e-.62-.12*sin(uT*.55+1.)-n*.16))*.65,r3=smoothstep(.04,.0,abs(e-1.25-n*.3-.1*sin(uT*.4)))*.3;if(inl>.5){r2=0.;r3=0.;}c=mix(c,mix(vec3(1.),vec3(.42,.52,.95),uNight),clamp(r1*.85+r2+r3,0.,1.)*(1.-.45*uNight));c+=vec3(1.)*smoothstep(.80,.86,m)*.16*(1.-uNight*.4);
  float g=exp(-max(e-.1,0.)*1.5)*smoothstep(.45,.8,ns(p*vec2(2.1,.9)+vec2(0.,uT*.35)));c=mix(c,vec3(1.,.44,.14),g*.62*uNight);float al=1.-smoothstep(.9,4.3,max(o,0.)+n*.7);gl_FragColor=linearToOutputTexel(vec4(c,al*al));}`}));Kt.geometry.setAttribute("position",new Ae(new Float32Array([-16,0,-16,-16,0,16,16,0,16,16,0,-16]),3)),Kt.geometry.setIndex([0,1,2,0,2,3]),Kt.frustumCulled=!1,Kt.renderOrder=-1,y.add(Kt);let he=z.filter(F=>F[5]>0),ge=new ze;ge.setAttribute("position",new Ae(new Float32Array(he.flatMap(F=>[F[0],F[1],F[2]])),3)),ge.setAttribute("s",new Ae(new Float32Array(he.map(F=>F[5])),1)),ge.setAttribute("o",new Ae(new Float32Array(he.map(F=>F[6]||0)),1));let X=new hs(ge,new Fe({transparent:!0,depthWrite:!1,blending:_s,blendEquation:Pn,blendSrc:hi,blendDst:hi,uniforms:{uNight:b.uNight,uO:b.uO,k:{value:1}},vertexShader:"attribute float s,o;uniform sampler2D uO;uniform float k,uNight;varying float g;void main(){vec4 p=viewMatrix*vec4(position,1.);p.xyz*=1.-.35/length(p.xyz);gl_Position=projectionMatrix*p;gl_PointSize=s*k/gl_Position.w;if(o>.5)gl_PointSize*=step(.9,texelFetch(uO,ivec2(int(o+.5),0),0).w);g=s>3.?1.:0.;}",fragmentShader:"uniform float uNight;varying float g;void main(){float d=length(gl_PointCoord-.5)*2.;vec3 c=mix(vec3(1.,.60,.24),vec3(.72,1.,.30),g);gl_FragColor=vec4(c*pow(max(0.,1.-d),2.6)*uNight*mix(.62,.42,g),0.);}"}));X.frustumCulled=!1,X.renderOrder=4,y.add(X);let Pe=9,ve=new ze,I=new Ae(new Float32Array((Pe*4+80)*3),3);I.setUsage(Pi),ve.setAttribute("position",I);{let F=[];for(let Z=0;Z<Pe;Z++){let st=Z*4;F.push(st,st+1,st+2,st,st+2,st+3)}for(let Z=0;Z<4;Z++)for(let st=0;st<9;st++){let dt=Pe*4+Z*20+st*2;F.push(dt,dt+1,dt+2,dt+1,dt+3,dt+2)}ve.setIndex(F)}let _=new Ue(ve,new Fe({side:sn,transparent:!0,uniforms:{},vertexShader:"void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(1.,.99,.96,.92);}"}));_.frustumCulled=!1,y.add(_);let Q=()=>{let F=g.getContext();if(!(F.getExtension("EXT_color_buffer_float")||F.getExtension("EXT_color_buffer_half_float")))return;let Z=T.attributes.position.count,st=512,dt=Math.ceil(Z/st),_t=new qe(st,dt,{type:hn,minFilter:Le,magFilter:Le,depthBuffer:!1}),j=h?640:896,at=new Rn(j,j),zt=new qe(j,j,{depthTexture:at,minFilter:Le,magFilter:Le}),bt=new Jn(-12.5,12.5,12.5,-12.5,1,50),Pt=new Fe({side:sn,colorWrite:!1,vertexShader:"void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(1.);}"}),Wt=new ii,ee=new ii,Qt=new Ue(T,Pt);Qt.frustumCulled=!1,Wt.add(Qt);let It=new ze;It.setAttribute("position",T.attributes.position),It.setAttribute("normal",T.attributes.normal);let Gt=new Fe({glslVersion:fr,depthTest:!1,depthWrite:!1,transparent:!0,blending:_s,blendEquation:Pn,blendSrc:hi,blendDst:hi,uniforms:{t:{value:at},V:{value:new xe},d:{value:new tt},z:{value:[st,dt]}},vertexShader:"uniform mat4 V;uniform vec3 d;uniform vec2 z;out vec3 p;out float w;void main(){w=max(dot(normalize(normal.xyz),d)+.12,0.);vec4 q=V*vec4(position+normal.xyz*.055+d*.03,1.);p=q.xyz*.5+.5;float i=float(gl_VertexID);gl_Position=vec4((vec2(mod(i,z.x),floor(i/z.x))+.5)/z*2.-1.,0.,1.);gl_PointSize=1.;}",fragmentShader:"uniform highp sampler2D t;in vec3 p;in float w;out vec4 o;void main(){float s=texture(t,p.xy).r;o=vec4(p.z<=s+.0012?w:0.,w,0.,1.);}"}),_e=new hs(It,Gt);_e.frustumCulled=!1,ee.add(_e);let ue=g.autoClear;g.autoClear=!1,g.setRenderTarget(_t),g.clear();let Oe=h?34:56;for(let ke=0;ke<Oe;ke++){let Er=(ke+.5)/Oe,Is=Math.sqrt(1-Er*.97),dc=Math.sqrt(1-Is*Is),pc=ke*2.39996,mc=new tt(Math.cos(pc)*dc,Is,Math.sin(pc)*dc);bt.position.copy(mc).multiplyScalar(26).add(new tt(0,1.5,.4)),bt.up.set(0,Math.abs(Is)>.95?0:1,Math.abs(Is)>.95?1:0),bt.lookAt(0,1.5,.4),bt.updateMatrixWorld(),g.setRenderTarget(zt),g.clear(),g.render(Wt,bt),Gt.uniforms.V.value.multiplyMatrices(bt.projectionMatrix,bt.matrixWorldInverse),Gt.uniforms.d.value.copy(mc),g.setRenderTarget(_t),g.render(ee,bt)}g.setRenderTarget(null),g.autoClear=ue,zt.dispose(),at.dispose(),Pt.dispose(),Gt.dispose(),b.uAO.value=_t.texture,b.uAW.value=1},rt=new re,lt={},Ct=["sk","hk","night"],Lt=["sc","sky","gr","deep","shal","rim"],ft=(F,Z,st)=>{for(let _t of Ct)lt[_t]=F[_t]+(Z[_t]-F[_t])*st;for(let _t of Lt)(lt[_t]??(lt[_t]=new re)).set(F[_t]).lerp(rt.set(Z[_t]),st);lt.sun=F.sun.map((_t,j)=>_t+(Z.sun[j]-_t)*st),A.color.copy(lt.sc),A.intensity=lt.sk,f.color.copy(lt.sky),f.groundColor.copy(lt.gr),f.intensity=lt.hk,b.uNight.value=lt.night,b.uDeep.value.copy(lt.deep),b.uShal.value.copy(lt.shal),b.uRim.value.copy(lt.rim),b.uSc.value.copy(lt.sc).multiplyScalar(lt.sk/2.5);let dt=new tt(...lt.sun).normalize();b.uSun.value.copy(dt),A.position.copy(dt).multiplyScalar(27).add(A.target.position),A.updateMatrixWorld(),A.target.updateMatrixWorld()},pt=null,Ot=(F,Z)=>{let st={...lt,sun:[...lt.sun]};for(let dt of Lt)st[dt]="#"+lt[dt].getHexString();x.time=F,Z?pt={a:st,b:yr[F],t:0,dur:Z}:(ft(yr[F],yr[F],0),pt=null,x.shadowIn=2)};ft(yr[o],yr[o],0);let Rt={x:0,y:0,z:0,yaw:0,pitch:0,d:40},wt={x:0,y:0,w:1,h:1},Bt=Object.keys(Rt),Ht=1,$t=1,ae=()=>[0,0,1,1],H=null,Nt=[];for(let F=0;F<20;F++){let Z=F/20*2*mt;Nt.push([Math.cos(Z)*9.3,.1,Math.sin(Z)*9.1])}Nt.push([en[0]+1.6,0,en[1]+1.4],[en[0],3.4,en[1]],[en[0]-1,0,en[1]+1.9],[-.25,9.3,-3.15],[-4.7,5.4,-3.7],[4.3,6.1,-3.7],[-9.6,2.2,6.1]);let gt=new tt,Ut=new xe,kt=()=>wt.w*Ht/(wt.h*$t)<1.12?1:1.42;function vt(F){let Z=F<1.2?.76:.62,st=-.1,dt=new tt(Math.sin(st)*Math.cos(Z),Math.sin(Z),Math.cos(st)*Math.cos(Z)),_t=new tt(Math.cos(st),0,-Math.sin(st)),j=dt.clone().cross(_t),at=new tt(0,1,0),zt=42;for(let bt=0;bt<30;bt++){let Pt=[9,-9,9,-9];for(let Wt of Nt){let ee=new tt(...Wt).sub(at),Qt=zt-ee.dot(dt),It=ee.dot(_t)/Qt/Oi/F,Gt=ee.dot(j)/Qt/Oi;Pt=[Math.min(Pt[0],It),Math.max(Pt[1],It),Math.min(Pt[2],Gt),Math.max(Pt[3],Gt)]}at.addScaledVector(_t,(Pt[0]+Pt[1])/2*Oi*F*zt*.8).addScaledVector(j,(Pt[2]+Pt[3])/2*Oi*zt*.8),zt*=1+(Math.max(Pt[1]-Pt[0],Pt[3]-Pt[2])/2/.985-1)*.7}return{x:at.x,y:at.y,z:at.z,yaw:st,pitch:Z,d:zt}}let jt={},Yt=F=>{let Z=kt();if(!F)return jt[Z]??(jt[Z]=vt(Z));let st=Ce[F];return{x:st.at[0],y:st.at[1]+st.cy,z:st.at[2],yaw:st.at[0]<-3.5?-.34:st.at[0]<-1?-.16:st.at[0]>3.5?.34:st.at[0]>1?.16:-.18,pitch:st.pitch,d:st.r/Oi/Math.min(1,Z)*(Z<1.2?1.2:1.16)}};function Te(){let F=Rt.yaw+x.spin,Z=Rt.pitch,st=Math.cos(Z),dt=Rt.d,_t=Rt.x,j=Rt.z;if(!x.mode&&!H||H&&!H.id){let It=Math.sin(x.spin*(H?H.k:1)),Gt=Math.cos(x.spin*(H?H.k:1));[_t,j]=[Rt.x*Gt+Rt.z*It,Rt.z*Gt-Rt.x*It]}m.position.set(_t+Math.sin(F)*st*dt,Rt.y+Math.sin(Z)*dt,j+Math.cos(F)*st*dt),m.up.set(0,1,0),Ut.lookAt(m.position,gt.set(_t,Rt.y,j),m.up),m.quaternion.setFromRotationMatrix(Ut);let at=kt(),zt=Math.min(wt.w*Ht/at,wt.h*$t),bt=2*Oi/zt,Pt=(wt.x+wt.w/2)*Ht,Wt=(wt.y+wt.h/2)*$t,ee=2,Qt=dt+26;m.projectionMatrix.makePerspective(-Pt*bt*ee,(Ht-Pt)*bt*ee,Wt*bt*ee,-($t-Wt)*bt*ee,ee,Qt),m.projectionMatrixInverse.copy(m.projectionMatrix).invert(),m.updateMatrixWorld(!0),X.material.uniforms.k.value=zt/Oi/2*g.getPixelRatio()}let Se=(F,Z,st,dt)=>{if(!F||F==="clinic")return!1;let _t=Ce[F],j=Yt(F).yaw,at=Z-_t.at[0],zt=st-_t.at[2],bt=at*Math.sin(j)+zt*Math.cos(j),Pt=Math.abs(at*Math.cos(j)-zt*Math.sin(j));return bt>.35+dt*.5&&Pt<_t.r*.62+dt&&!(Math.hypot(at,zt)<_t.r*.45)},fn=F=>{for(let Z=1;Z<W;Z++)St[Z]=$[Z][4]!==F&&Se(F,$[Z][0],$[Z][2],$[Z][3])?0:1},dn=F=>{[wt.x,wt.y,wt.w,wt.h]=ae(F)};function Po(F,Z=1.05){if(fn(F),!Z||a){Mt.set(St);for(let at=1;at<W;at++)K[at*4+3]=Mt[at];ot.needsUpdate=!0;for(let at=0;at<ut;at++)U[at][7]&&Zt.setZ(at,U[at][5]*Mt[U[at][7]]);x.shadowIn=2}let st={...wt};dn(F);let dt=Yt(F),_t={...wt};if(!Z||a){Object.assign(Rt,dt),x.spin=x.spinTo=0,H=null;return}Object.assign(wt,st);let j={...Rt,yaw:Rt.yaw+x.spin};if(!x.mode||!F){let at=Math.sin(x.spin),zt=Math.cos(x.spin);x.was||([j.x,j.z]=[Rt.x*zt+Rt.z*at,Rt.z*zt-Rt.x*at])}x.spin=x.spinTo=0,Object.assign(Rt,j),H={id:F,a:j,g:dt,p0:st,p1:_t,t:0,dur:Z,k:1,hop:Math.min(3.5,Math.hypot(j.x-dt.x,j.z-dt.z)*.22)*(x.was&&F?1:.25)}}let Mr=b.uM.value,Es=new yn,Bi=new Cn,Io=new tt(1,1,1),br=new tt,zi={},Ie=(F,Z,st,dt,_t=0,j=0,at=0,zt=1)=>{let bt=zi[F]??(zi[F]=ne[F]?R(ne[F]):0);bt&&Mt[bt]<1&&(zt*=Math.max(1e-4,Mt[bt]),st=$[bt][1]+(st-$[bt][1])*Mt[bt]),Mr[q.parts[F].i].compose(gt.set(Z,st,dt),Es.setFromEuler(Bi.set(j,_t,at,"YXZ")),br.set(zt,zt,zt))},Cs=F=>x.mode===F?1:0,We={},ki=[],Rs={bus:.0185},De={t:.74,v:0,wait:0},Vi=[[-6.9,8.3,-4.6,1.15],[7.2,7.6,-5.2,1],[-8.9,5.7,-.4,.85],[8.7,5.2,1.2,.8]],Sr=[[-3,3.9,-5.5],[2.5,4.4,-5.2],[-6.7,2.6,-2.1],[6.5,2.8,-1.9]];function Ps(F){let Z=x.now,st=a?0:1;for(let j in Ce)We[j]=(We[j]||0)+(Cs(j)-(We[j]||0))*(1-Math.exp(-F*3));let dt=j=>q.parts[j].at,_t=j=>q.parts[j].ry;if(!c){{let j=Z*(.16+.14*We.syllabus)%1,at=gi(0,.55,j);Ie("page",...dt("page"),_t("page"));let zt=new xe().compose(gt.set(...dt("page")),Es.setFromEuler(Bi.set(0,_t("page"),0)),Io),bt=new xe().makeRotationX(.62),Pt=new xe().makeRotationZ(st*at*2.95+.08),Wt=bt.clone().invert();Mr[q.parts.page.i].copy(zt.multiply(bt).multiply(Pt).multiply(Wt))}{let j=Ce.certificate,at=new Date(Date.now()+(330+new Date().getTimezoneOffset())*6e4),zt=at.getMinutes()+at.getSeconds()/60,bt=at.getHours()%12+zt/60,Pt=Math.cos(j.ry),Wt=Math.sin(j.ry),ee=.905,Qt=j.at[0]+ee*Wt,It=j.at[2]+ee*Pt,Gt=We.certificate*Math.max(0,1-(x.live||0)/2.2)*st*6.28;Ie("hour",Qt,j.at[1]+2.58,It,j.ry,0,-bt/12*2*mt-Gt/12),Ie("minute",Qt+.012*Wt,j.at[1]+2.58,It+.012*Pt,j.ry,0,-zt/60*2*mt-Gt)}Ie("chest",...dt("chest"),_t("chest"),0,Math.sin(Z*1.5)*(.05+.13*We.doctors)*st),Ie("swing",...dt("swing"),_t("swing"),Math.sin(Z*1.7)*(.16+.3*We.parents)*st),Ie("ticket",dt("ticket")[0],dt("ticket")[1]+Math.sin(Z*1.6)*.035*st,dt("ticket")[2],_t("ticket")+Math.sin(Z*.9)*(.12+.3*We.fees)*st,0,0,1+.07*We.fees),Ie("mark",dt("mark")[0],dt("mark")[1]+Math.sin(Z*1.4)*.05*st,dt("mark")[2],Math.sin(Z*.8)*.5*st+We.questions*Math.sin(Z*1.6)*.5*st,0,0,1+.12*We.questions),x.wh=(x.wh||0)+F*(.35+2.6*We.free)*st,Ie("wheel",...dt("wheel"),_t("wheel"),0,x.wh);{let j=Z*.35%1,at=(j<.32?Math.sin(Z*44)*.07:0)*st*(.6+We.contact);Ie("handset",dt("handset")[0],dt("handset")[1]+Math.abs(at)*.5,dt("handset")[2],_t("handset"),0,at)}for(let j=0;j<3;j++){let at=Z*.55%1,zt=st?.86+.2*Math.exp(-Math.pow((at-.25-j*.17)/.1,2)):1;Ie("wifi"+j,...dt("wifi"+j),0,0,0,j?Math.max(.001,zt):1)}{let at=((.984-De.t)%1+1)%1,zt=at<.09||at>.985;if(De.wait>0)De.wait-=F,De.v=0,De.wait<=0&&(De.t+=.02);else{let Pt=zt&&at<.09?Math.max(.0016,.019*Math.sqrt(at/.09)):.019;De.v+=(Pt-De.v)*(1-Math.exp(-F*3)),De.t=(De.t+De.v*F*st)%1,at<.0018&&st&&(De.wait=4.5)}let bt=(Pt,Wt,ee)=>{let Qt=kn((Wt+1)%1),It=kn((Wt+1.006)%1),Gt=Math.atan2(It[0]-Qt[0],It[2]-Qt[2]),_e=-Math.atan2(It[1]-Qt[1],Math.hypot(It[0]-Qt[0],It[2]-Qt[2])),ue=Qt[0]+Math.cos(Gt)*ee,Oe=Qt[2]-Math.sin(Gt)*ee,ke=x["v"+Pt]=(x["v"+Pt]??1)+((Se(x.mode,ue,Oe,.9)&&x.mode!=="week"?0:1)-(x["v"+Pt]??1))*(1-Math.exp(-F*7));return Ie(Pt,ue,Qt[1]+.01,Oe,Gt,_e,0,Math.max(1e-4,ke)),x.bf=ke,[ue,Qt[1],Oe,Gt]};ki[0]=[...bt("bus",De.t,0),.55,1.25,.6*x.bf],x.au=((x.au??.42)-.0125*F*st+1)%1;{let Pt=x.au,Wt=kn(Pt),ee=kn((Pt+.994)%1),Qt=Math.atan2(ee[0]-Wt[0],ee[2]-Wt[2]),It=-Math.atan2(ee[1]-Wt[1],Math.hypot(ee[0]-Wt[0],ee[2]-Wt[2])),Gt=(Math.abs((Pt-De.t+1.5)%1-.5)<.045,0);Ie("auto",Wt[0]*(1-Gt),Wt[1]+.01,Wt[2],Qt,It,0,Math.abs((Pt-De.t+1.5)%1-.5)<.04?1e-4:.92),ki[1]=[Wt[0],Wt[1],Wt[2],Qt,.42,.65,Math.abs((Pt-De.t+1.5)%1-.5)<.04?0:.55]}}{let j=Z*.018*st,at=2.25+Math.sin(j*2)*.35,zt=Math.cos(at)*11,bt=Math.sin(at)*10.5;Ie("boat0",zt,.02+Math.sin(Z*1.2)*.025*st,bt,-1.2+Math.sin(Z*.4)*.12,0,Math.sin(Z*1.1)*.05*st,1.05);let Pt=.62+Math.sin(j*2.4+1)*.22;Ie("boat1",Math.cos(Pt)*11.3-.2,.02+Math.sin(Z*1.1+2)*.025*st,Math.sin(Pt)*7.6-1.4,.6+Math.sin(Z*.35)*.12,0,Math.sin(Z+1)*.05*st,.95)}for(let j=0;j<4;j++){let[at,zt,bt,Pt]=Vi[j],Wt=at+Math.sin(Z*.5+j*2)*.35*st,ee=zt+Math.sin(Z*.8+j)*.22*st;Ie("kite"+j,Wt,ee,bt,m.yawV||0,-.1,.25*Math.sin(Z*.7+j*1.7)*st+(j%2?-.2:.2),Pt*1.25);let Qt=Sr[j];for(let It=0;It<10;It++){let Gt=It/9,_e=Pe*4+j*20+It*2,ue=Qt[0]+(Wt-Qt[0])*Gt,Oe=Qt[1]+(ee-.55*Pt-Qt[1])*Gt-.7*4*Gt*(1-Gt)*.5,ke=Qt[2]+(bt-Qt[2])*Gt;I.setXYZ(_e,ue-.011,Oe,ke),I.setXYZ(_e+1,ue+.011,Oe,ke)}}for(let j=0;j<3;j++){let at=[-8.7,10,-2.5][j]+Math.sin(Z*.05+j)*.5*st;Ie("cloud"+j,at,[5.2,5.6,8.2][j],[-8.4,-9.5,-13][j],m.yawV||0,0,0,[.95,1.1,.9][j])}for(let j=0;j<Pe;j++){let at=Z*.16*st+j*.13+(j>4?2.6:0),zt=6.2+j%3*.5+(j>4?1.6:0),bt=Math.cos(at)*zt-.2,Pt=Math.sin(at)*zt*.8-2.6,Wt=8+j%4*.24-(j>4?1.6:0)+Math.sin(Z+j)*.1*st,ee=Math.sin(Z*9+j*1.7)*.13*st+.05,Qt=-Math.sin(at),It=Math.cos(at)*.8,Gt=.23;I.setXYZ(j*4,bt+Qt*Gt*.55,Wt,Pt+It*Gt*.55),I.setXYZ(j*4+1,bt-It*Gt*1.35,Wt+ee,Pt+Qt*Gt*1.35),I.setXYZ(j*4+2,bt-Qt*Gt*.25,Wt,Pt-It*Gt*.25),I.setXYZ(j*4+3,bt+It*Gt*1.35,Wt+ee,Pt-Qt*Gt*1.35)}I.needsUpdate=!0}for(let j of B.list){let at,zt,bt,Pt,Wt=0,ee=0,Qt=0;if(j.walk!=null){let It=Tt[j.walk];j.t+=j.v*F*st/It.L;let Gt=It.f(j.t),_e=It.f(j.t+.004);Pt=Math.atan2(_e[0]-Gt[0],_e[1]-Gt[1]),at=Gt[0]+Math.cos(Pt)*(j.side+.12),bt=Gt[1]-Math.sin(Pt)*(j.side+.12),zt=cu(at,Gt[1]),Wt=1,ee=j.t*It.L*11}else if(j.ramp){j.t=(j.t+j.v*F*st/30*j.ramp+1)%1;let It=j.t,Gt=hc+It*uc,_e=2.84-It*1.36,ue=Ce.clinic.at;at=ue[0]+Math.sin(Gt)*(_e-.04),bt=ue[2]+Math.cos(Gt)*(_e-.04),zt=ue[1]+.12+4.5*gi(-.04,1.04,It),Pt=Gt+mt/2*(j.ramp>0?1:-1),Wt=1,ee=It*260,j.place="clinic",j.up=1}else{[at,zt,bt]=j.p,Pt=j.ry,Qt=j.do==="wave"?1:j.do==="cheer"?2:0;let It=j.place;Qt&&It&&!(We[It]>.3)&&(Z*.13+j.i*.37)%1>.3&&(Qt=0),j.do==="cheer"&&(Qt=We[It]>.3||Qt?2:0)}B.pos.setXYZW(j.i,at,zt,bt,Pt),j.f=(j.f??1)+((Se(x.mode,at,bt,.1)&&j.place!==x.mode?0:1)-(j.f??1))*(1-Math.exp(-F*8)),B.an.setXYZW(j.i,ee,Wt*st,Qt,j.gone?5e-4:Math.max(.001,j.size*j.f*(j.up?Mt[1]:1))+(j.sit?10:0)),Zt.setZ(ut+j.i,.5*j.f),At.setXYZW(ut+j.i,at+.04,zt,bt-.02,Pt)}B.pos.needsUpdate=B.an.needsUpdate=!0,ki.forEach((j,at)=>{let zt=ut+B.list.length+at;At.setXYZW(zt,j[0],j[1],j[2],j[3]),Zt.setXYZ(zt,j[4],j[5],j[6])}),At.needsUpdate=!0,Zt.needsUpdate=!0}if(!c){for(let F of B.list)if(F.p){let Z=9;for(let st in Ce){let dt=Ce[st].at,_t=Math.hypot(F.p[0]-dt[0],F.p[2]-dt[2]);_t<Z&&(Z=_t,F.place=st)}}}function wr(F){x.now+=F,b.uT.value=x.now;let Z=!1;if(pt){pt.t+=F;let dt=Di(pt.t/pt.dur);ft(pt.a,pt.b,dt*dt*(3-2*dt)),(x.frames%(h?4:2)===0||dt>=1)&&(x.shadowIn=1),dt>=1&&(pt=null),Z=!0}if(H){H.t+=F;let dt=Di(H.t/H.dur),_t=dt<.5?4*dt*dt*dt:1-Math.pow(-2*dt+2,3)/2;for(let j of Bt)Rt[j]=H.a[j]+(H.g[j]-H.a[j])*_t;Rt.d+=H.hop*Math.sin(dt*mt);for(let j in wt)wt[j]=H.p0[j]+(H.p1[j]-H.p0[j])*_t;H.k=1-_t,dt>=1&&(H=null,x.live=0),Z=!0}else x.mode&&(x.live+=F);{let dt=!1;for(let _t=1;_t<W;_t++){let j=St[_t]-Mt[_t];j&&(dt=!0,Mt[_t]=Math.abs(j)<.012?St[_t]:Mt[_t]+j*(1-Math.exp(-F*(j>0?7:11))),K[_t*4+3]=Mt[_t])}if(dt){ot.needsUpdate=!0;for(let _t=0;_t<ut;_t++)U[_t][7]&&Zt.setZ(_t,U[_t][5]*Mt[U[_t][7]]);(x.frames%(h?3:2)===0||!St.some((_t,j)=>_t!==Mt[j]))&&(x.shadowIn=1),Z=!0}}let st=x.spinTo-x.spin;return x.drag==null&&Math.abs(x.sv||0)>.002&&(x.spinTo=Tr(x.spinTo+x.sv*F),x.sv*=Math.exp(-F*3.2)),x.spin+=st*(1-Math.exp(-F*12)),Math.abs(st)>.001&&(Z=!0),m.yawV=Rt.yaw+x.spin,Ps(F),Z}let Tr=F=>x.mode?Di(F,-.6,.6):F;function Ar(){Te(),x.shadowIn>0&&(g.shadowMap.needsUpdate=!0,x.shadowIn--,x.passes++),g.render(y,m),x.frames++,s?.()}function Lo(F){x.times.push(F),x.times.length>240&&x.times.shift(),x.slow=x.slow*.94+F*.06,!(p||!e||x.frames<50||x.frames-(x.since||0)<45)&&x.slow>30&&(x.since=x.frames,x.slow=17,x.step++,x.step===1?(g.setPixelRatio(Math.max(1,g.getPixelRatio()*.75)),g.setSize(Ht,$t,!1)):x.step===2?(g.setPixelRatio(Math.max(.8,g.getPixelRatio()*.8)),g.setSize(Ht,$t,!1),ht.visible=!h||!1,X.visible=!0):e())}function Gi(F){if(x.raf=0,!x.vis||x.dead)return;let Z=x.last?F-x.last:16.7;if(x.quiet&&Z<30){x.raf=requestAnimationFrame(Gi);return}x.last=F;let st=Math.min(.05,Z/1e3),dt=wr(st)||x.drag!=null;if(Ar(),Z<400&&Lo(x.quiet?Z/2:Z),dt?x.idle=0:x.idle+=st,x.quiet=!dt,!dt&&(a||x.idle>26)){x.last=0;return}x.raf=requestAnimationFrame(Gi)}let M=()=>{x.idle=0,x.quiet=!1,!x.raf&&!p&&!x.dead&&(x.last=0,x.raf=requestAnimationFrame(Gi))},J=F=>{let Z=gt.set(...F).project(m);return[(Z.x*.5+.5)*Ht,(.5-Z.y*.5)*$t,Z.z]},ct=(F,Z)=>{let st=null,dt=1e9;for(let _t in Ce){let j=Ce[_t],at=J([j.at[0],j.at[1]+j.cy*.9,j.at[2]]),zt=J([j.at[0],j.at[1]+j.top*.92,j.at[2]]),bt=Math.abs(at[1]-zt[1]),Pt=Math.max(26,bt*(_t==="clinic"?.95:1.25)),Wt=Math.max(26,bt*1.3),ee=Math.hypot((F-at[0])/Pt,(Z-at[1])/Wt);ee<1.12&&ee<dt&&(dt=ee,st=_t)}return st};x.busAt=F=>{De.t=F,De.wait=99};let it={_:{pick(F){for(let Z of B.list)!F(Z)&&!Z.extra&&(Z.up=1,Z.gone=1)},U:b,mats:v,scene:y,sun:A,hemi:f,folk:ht,move:D,city:S,dark:te,halo:X,sea:Kt,thin:_,cur:lt,HEAD:E,BODY:C,objs:$,OD:K,OT:ot,now:Mt,want:St,THREE:{Mesh:Ue,MeshDepthMaterial:Ti,DirectionalLight:ps,WebGLRenderTarget:qe,HalfFloatType:hn,FloatType:cn,DepthTexture:Rn,ShaderMaterial:Fe,Vector3:tt,Matrix4:xe,Scene:ii,OrthographicCamera:Jn,BufferGeometry:ze,BufferAttribute:Ae,NearestFilter:Le,CustomBlending:_s,OneFactor:hi,AddEquation:Pn,DoubleSide:sn}},st:x,view:Rt,gl:g,cam:m,scene:y,F:{phone:1,wide:1.42},get mode(){return x.mode},get frame(){return kt()},size(F,Z,st){F&&Z&&(Ht=F,$t=Z),st&&(ae=st),g.setSize(Ht,$t,!1),H||(dn(x.mode),Object.assign(Rt,Yt(x.mode))),x.shadowIn=Math.max(x.shadowIn,1),M()},go(F,Z){x.was=x.mode,x.mode=F||null,x.sv=0,Po(F||null,Z),M()},light(F,Z=1.6){F!==x.time&&(Ot(F,a?0:Z),M())},anchor(F){let Z=Ce[F],st=J([Z.at[0],Z.at[1]+Z.top,Z.at[2]]),dt=J([Z.at[0],Z.at[1]+.1,Z.at[2]]);return[st[0],st[1],dt[0],dt[1],st[2]]},hit:ct,ask:M,spin(F){x.spinTo=x.spin=F,M()},nudge(){if(a||x.mode)return;let F=x.now;x.sv=0,x.spinTo=.17,x.nud=1,setTimeout(()=>{x.nud&&!x.mode&&(x.spinTo=0,M()),x.nud=0},900),M()},at(F){let Z=Math.max(1,Math.round(F/.02));for(let st=0;st<Z;st++)wr(F/Z)},shot(){x.shadowIn=1,Ar()},info:()=>({all:Math.round(x.tris),drawn:g.info.render.triangles,calls:g.info.render.calls,corners:T.attributes.position.count,city:G.i.length/3,moving:q.g.i.length/3,people:B.list.length,person:B.g.index.count/3,parts:q.n}),dispose(){x.dead=!0,cancelAnimationFrame(x.raf),nt.forEach(F=>F()),g.dispose()}},nt=[],Dt=(F,Z,st,dt)=>{F.addEventListener(Z,st,dt),nt.push(()=>F.removeEventListener(Z,st,dt))},Et=null,Ft=n.parentElement||n;n.style.touchAction="pan-y";let Xt=F=>{let Z=n.getBoundingClientRect();return[F.clientX-Z.left,F.clientY-Z.top]};Dt(Ft,"pointerdown",F=>{if(!F.isPrimary||F.target.closest(".tools,.whole,.flat"))return;let[Z,st]=Xt(F);r?.(),x.nud=0,Et={x:Z,y:st,s:x.spinTo,m:0,lx:Z,lt:F.timeStamp,on:F.target===n},x.sv=0,x.drag=1,M()}),Dt(Ft,"pointermove",F=>{let[Z,st]=Xt(F);if(Et){if(Et.m=Math.max(Et.m,Math.abs(Z-Et.x),Math.abs(st-Et.y)),Et.m>7){if(!Et.cap){Et.cap=1;try{n.setPointerCapture(F.pointerId)}catch{}}let dt=F.timeStamp-Et.lt;dt>0&&(x.sv=x.sv*.6-(Z-Et.lx)/Ht*2/dt*1e3*.4),Et.lx=Z,Et.lt=F.timeStamp,x.spinTo=Tr(Et.s-(Z-Et.x)/Ht*2),M()}}else F.pointerType==="mouse"&&n.classList.toggle("point",!!ct(Z,st))});let Jt=F=>{if(x.drag=null,Et&&Et.on&&F.type==="pointerup"&&Et.m<9){x.sv=0;let Z=ct(...Xt(F));Z&&Z!==x.mode&&t?.(Z)}Et&&F.timeStamp-Et.lt>90&&(x.sv=0),Et=null,M()};Dt(Ft,"pointerup",Jt),Dt(Ft,"pointercancel",Jt),Dt(Ft,"pointerleave",F=>{Et&&!Et.cap&&Jt(F)});let le=new IntersectionObserver(([F])=>{x.seen=F.isIntersecting,x.vis=x.seen&&!document.hidden,x.last=0,x.vis&&M()});p||le.observe(n),nt.push(()=>le.disconnect()),Dt(document,"visibilitychange",()=>{x.vis=!document.hidden&&x.seen!==!1,x.last=0,x.vis&&M()}),Dt(n,"webglcontextlost",F=>{F.preventDefault(),i?.()}),await k();let de=performance.now();return Q(),x.bake=performance.now()-de,Object.assign(Rt,vt(1)),Ps(1/60),g.compileAsync&&!p&&await g.compileAsync(y,m).catch(()=>{}),it}export{Ce as PLACES,uv as map};
