/* Miras. — ziyaretçiler (scripts/insan-paket.mjs ile üretilir) */
var MIRAS_KOK=new URL("..",document.currentScript.src).href;
"use strict";(()=>{var fr="169";var on=0,$n=1,Fe=2;var lo=1;var co=100;var uo=204,ho=205;var fo=0,po=1,mo=2,Qi=3,go=4,yo=5,xo=6,_o=7,$c=0;var el=300;var vo=1e3,Pi=1001,bo=1002,Mo=1003;var Jc=1006;var jc=1008;var Qc=1009;var tu=1014,tr=1015,nl=1016;var Xn=1023;var eu=1028,nu=1029;var er=2300,zs=2301,fs=2302,So=2400,Eo=2401,wo=2402;var iu=3200,il=3201;var ru=0;var rl="",Lt="srgb",ua="srgb-linear",su="display-p3",sl="display-p3-linear",Os="linear",Ao="srgb",To="rec709",Ro="p3";var Xe=7680;var Co=519;var Hs=35044,ha=35048;var Ie=2e3,Vs=2001,ln=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let i=this._listeners[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,s=i.length;r<s;r++)i[r].call(this,t);t.target=null}}},ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var rm=Math.PI/180,sm=180/Math.PI;function xe(){let a=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ft[a&255]+ft[a>>8&255]+ft[a>>16&255]+ft[a>>24&255]+"-"+ft[t&255]+ft[t>>8&255]+"-"+ft[t>>16&15|64]+ft[t>>24&255]+"-"+ft[e&63|128]+ft[e>>8&255]+"-"+ft[e>>16&255]+ft[e>>24&255]+ft[n&255]+ft[n>>8&255]+ft[n>>16&255]+ft[n>>24&255]).toLowerCase()}function mt(a,t,e){return Math.max(t,Math.min(e,a))}function au(a,t){return(a%t+t)%t}function ds(a,t,e){return(1-e)*a+e*t}function Xt(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return a/4294967295;case Uint16Array:return a/65535;case Uint8Array:return a/255;case Int32Array:return Math.max(a/2147483647,-1);case Int16Array:return Math.max(a/32767,-1);case Int8Array:return Math.max(a/127,-1);default:throw new Error("Invalid component type.")}}function G(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return Math.round(a*4294967295);case Uint16Array:return Math.round(a*65535);case Uint8Array:return Math.round(a*255);case Int32Array:return Math.round(a*2147483647);case Int16Array:return Math.round(a*32767);case Int8Array:return Math.round(a*127);default:throw new Error("Invalid component type.")}}var X=class a{constructor(t=0,e=0){a.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(mt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,s=this.y-t.y;return this.x=r*n-s*i+t.x,this.y=r*i+s*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},U=class a{constructor(t,e,n,i,r,s,o,l,c){a.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,s,o,l,c)}set(t,e,n,i,r,s,o,l,c){let u=this.elements;return u[0]=t,u[1]=i,u[2]=o,u[3]=e,u[4]=r,u[5]=l,u[6]=n,u[7]=s,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,s=n[0],o=n[3],l=n[6],c=n[1],u=n[4],f=n[7],h=n[2],d=n[5],p=n[8],m=i[0],g=i[3],x=i[6],y=i[1],_=i[4],v=i[7],b=i[2],S=i[5],E=i[8];return r[0]=s*m+o*y+l*b,r[3]=s*g+o*_+l*S,r[6]=s*x+o*v+l*E,r[1]=c*m+u*y+f*b,r[4]=c*g+u*_+f*S,r[7]=c*x+u*v+f*E,r[2]=h*m+d*y+p*b,r[5]=h*g+d*_+p*S,r[8]=h*x+d*v+p*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],s=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*s*u-e*o*c-n*r*u+n*o*l+i*r*c-i*s*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],s=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=u*s-o*c,h=o*l-u*r,d=c*r-s*l,p=e*f+n*h+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return t[0]=f*m,t[1]=(i*c-u*n)*m,t[2]=(o*n-i*s)*m,t[3]=h*m,t[4]=(u*e-i*l)*m,t[5]=(i*r-o*e)*m,t[6]=d*m,t[7]=(n*l-c*e)*m,t[8]=(s*e-n*r)*m,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,s,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*s+c*o)+s+t,-i*c,i*l,-i*(-c*s+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(ps.makeScale(t,e)),this}rotate(t){return this.premultiply(ps.makeRotation(-t)),this}translate(t,e){return this.premultiply(ps.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ps=new U;function ou(a){for(let t=a.length-1;t>=0;--t)if(a[t]>=65535)return!0;return!1}function Gs(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}var Po=new U().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Io=new U().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Fn={[ua]:{transfer:Os,primaries:To,luminanceCoefficients:[.2126,.7152,.0722],toReference:a=>a,fromReference:a=>a},[Lt]:{transfer:Ao,primaries:To,luminanceCoefficients:[.2126,.7152,.0722],toReference:a=>a.convertSRGBToLinear(),fromReference:a=>a.convertLinearToSRGB()},[sl]:{transfer:Os,primaries:Ro,luminanceCoefficients:[.2289,.6917,.0793],toReference:a=>a.applyMatrix3(Io),fromReference:a=>a.applyMatrix3(Po)},[su]:{transfer:Ao,primaries:Ro,luminanceCoefficients:[.2289,.6917,.0793],toReference:a=>a.convertSRGBToLinear().applyMatrix3(Io),fromReference:a=>a.applyMatrix3(Po).convertLinearToSRGB()}},lu=new Set([ua,sl]),kt={enabled:!0,_workingColorSpace:ua,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(a){if(!lu.has(a))throw new Error(`Unsupported working color space, "${a}".`);this._workingColorSpace=a},convert:function(a,t,e){if(this.enabled===!1||t===e||!t||!e)return a;let n=Fn[t].toReference,i=Fn[e].fromReference;return i(n(a))},fromWorkingColorSpace:function(a,t){return this.convert(a,this._workingColorSpace,t)},toWorkingColorSpace:function(a,t){return this.convert(a,t,this._workingColorSpace)},getPrimaries:function(a){return Fn[a].primaries},getTransfer:function(a){return a===rl?Os:Fn[a].transfer},getLuminanceCoefficients:function(a,t=this._workingColorSpace){return a.fromArray(Fn[t].luminanceCoefficients)}};function sn(a){return a<.04045?a*.0773993808:Math.pow(a*.9478672986+.0521327014,2.4)}function ms(a){return a<.0031308?a*12.92:1.055*Math.pow(a,.41666)-.055}var Ye,Ws=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ye===void 0&&(Ye=Gs("canvas")),Ye.width=t.width,Ye.height=t.height;let n=Ye.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ye}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Gs("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let s=0;s<r.length;s++)r[s]=sn(r[s]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(sn(e[n]/255)*255):e[n]=sn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},cu=0,Xs=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=xe(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let s=0,o=i.length;s<o;s++)i[s].isDataTexture?r.push(gs(i[s].image)):r.push(gs(i[s]))}else r=gs(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function gs(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?Ws.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var uu=0,Tt=class a extends ln{constructor(t=a.DEFAULT_IMAGE,e=a.DEFAULT_MAPPING,n=Pi,i=Pi,r=Jc,s=jc,o=Xn,l=Qc,c=a.DEFAULT_ANISOTROPY,u=rl){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:uu++}),this.uuid=xe(),this.name="",this.source=new Xs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=s,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new X(0,0),this.repeat=new X(1,1),this.center=new X(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new U,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==el)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case vo:t.x=t.x-Math.floor(t.x);break;case Pi:t.x=t.x<0?0:1;break;case bo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case vo:t.y=t.y-Math.floor(t.y);break;case Pi:t.y=t.y<0?0:1;break;case bo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Tt.DEFAULT_IMAGE=null;Tt.DEFAULT_MAPPING=el;Tt.DEFAULT_ANISOTROPY=1;var cn=class a{constructor(t=0,e=0,n=0,i=1){a.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i+s[12]*r,this.y=s[1]*e+s[5]*n+s[9]*i+s[13]*r,this.z=s[2]*e+s[6]*n+s[10]*i+s[14]*r,this.w=s[3]*e+s[7]*n+s[11]*i+s[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],u=l[4],f=l[8],h=l[1],d=l[5],p=l[9],m=l[2],g=l[6],x=l[10];if(Math.abs(u-h)<.01&&Math.abs(f-m)<.01&&Math.abs(p-g)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+m)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+x-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,v=(d+1)/2,b=(x+1)/2,S=(u+h)/4,E=(f+m)/4,w=(p+g)/4;return _>v&&_>b?_<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(_),i=S/n,r=E/n):v>b?v<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(v),n=S/i,r=w/i):b<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(b),n=E/r,i=w/r),this.set(n,i,r,e),this}let y=Math.sqrt((g-p)*(g-p)+(f-m)*(f-m)+(h-u)*(h-u));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(f-m)/y,this.z=(h-u)/y,this.w=Math.acos((c+d+x-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var rt=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,s,o){let l=n[i+0],c=n[i+1],u=n[i+2],f=n[i+3],h=r[s+0],d=r[s+1],p=r[s+2],m=r[s+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f;return}if(o===1){t[e+0]=h,t[e+1]=d,t[e+2]=p,t[e+3]=m;return}if(f!==m||l!==h||c!==d||u!==p){let g=1-o,x=l*h+c*d+u*p+f*m,y=x>=0?1:-1,_=1-x*x;if(_>Number.EPSILON){let b=Math.sqrt(_),S=Math.atan2(b,x*y);g=Math.sin(g*S)/b,o=Math.sin(o*S)/b}let v=o*y;if(l=l*g+h*v,c=c*g+d*v,u=u*g+p*v,f=f*g+m*v,g===1-o){let b=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=b,c*=b,u*=b,f*=b}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,s){let o=n[i],l=n[i+1],c=n[i+2],u=n[i+3],f=r[s],h=r[s+1],d=r[s+2],p=r[s+3];return t[e]=o*p+u*f+l*d-c*h,t[e+1]=l*p+u*h+c*f-o*d,t[e+2]=c*p+u*d+o*h-l*f,t[e+3]=u*p-o*f-l*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,s=t._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(i/2),f=o(r/2),h=l(n/2),d=l(i/2),p=l(r/2);switch(s){case"XYZ":this._x=h*u*f+c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f-h*d*p;break;case"YXZ":this._x=h*u*f+c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f+h*d*p;break;case"ZXY":this._x=h*u*f-c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f-h*d*p;break;case"ZYX":this._x=h*u*f-c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f+h*d*p;break;case"YZX":this._x=h*u*f+c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f-h*d*p;break;case"XZY":this._x=h*u*f-c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f+h*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+s)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],s=e[1],o=e[5],l=e[9],c=e[2],u=e[6],f=e[10],h=n+o+f;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(u-l)*d,this._y=(r-c)*d,this._z=(s-i)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(u-l)/d,this._x=.25*d,this._y=(i+s)/d,this._z=(r+c)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(i+s)/d,this._y=.25*d,this._z=(l+u)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(s-i)/d,this._x=(r+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(mt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,s=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+s*o+i*c-r*l,this._y=i*u+s*l+r*o-n*c,this._z=r*u+s*c+n*l-i*o,this._w=s*u-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,r=this._z,s=this._w,o=s*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=s,this._x=n,this._y=i,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-e;return this._w=d*s+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),u=Math.atan2(c,o),f=Math.sin((1-e)*u)/c,h=Math.sin(e*u)/c;return this._w=s*f+this._w*h,this._x=n*f+this._x*h,this._y=i*f+this._y*h,this._z=r*f+this._z*h,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},M=class a{constructor(t=0,e=0,n=0){a.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ko.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ko.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,s=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*s,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*s,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*s,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,s=t.y,o=t.z,l=t.w,c=2*(s*i-o*n),u=2*(o*e-r*i),f=2*(r*n-s*e);return this.x=e+l*c+s*f-o*u,this.y=n+l*u+o*c-r*f,this.z=i+l*f+r*u-s*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,s=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*s-n*l,this.z=n*o-i*s,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ys.copy(this).projectOnVector(t),this.sub(ys)}reflect(t){return this.sub(ys.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(mt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ys=new M,ko=new rt,V=class{constructor(t=new M(1/0,1/0,1/0),e=new M(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(zt.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(zt.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=zt.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let s=0,o=r.count;s<o;s++)t.isMesh===!0?t.getVertexPosition(s,zt):zt.fromBufferAttribute(r,s),zt.applyMatrix4(t.matrixWorld),this.expandByPoint(zt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ii.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ii.copy(n.boundingBox)),Ii.applyMatrix4(t.matrixWorld),this.union(Ii)}let i=t.children;for(let r=0,s=i.length;r<s;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,zt),zt.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Bn),ki.subVectors(this.max,Bn),Ke.subVectors(t.a,Bn),qe.subVectors(t.b,Bn),Ze.subVectors(t.c,Bn),fe.subVectors(qe,Ke),de.subVectors(Ze,qe),we.subVectors(Ke,Ze);let e=[0,-fe.z,fe.y,0,-de.z,de.y,0,-we.z,we.y,fe.z,0,-fe.x,de.z,0,-de.x,we.z,0,-we.x,-fe.y,fe.x,0,-de.y,de.x,0,-we.y,we.x,0];return!xs(e,Ke,qe,Ze,ki)||(e=[1,0,0,0,1,0,0,0,1],!xs(e,Ke,qe,Ze,ki))?!1:(Li.crossVectors(fe,de),e=[Li.x,Li.y,Li.z],xs(e,Ke,qe,Ze,ki))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,zt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(zt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ee[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ee[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ee[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ee[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ee[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ee[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ee[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ee[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ee),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},ee=[new M,new M,new M,new M,new M,new M,new M,new M],zt=new M,Ii=new V,Ke=new M,qe=new M,Ze=new M,fe=new M,de=new M,we=new M,Bn=new M,ki=new M,Li=new M,Ae=new M;function xs(a,t,e,n,i){for(let r=0,s=a.length-3;r<=s;r+=3){Ae.fromArray(a,r);let o=i.x*Math.abs(Ae.x)+i.y*Math.abs(Ae.y)+i.z*Math.abs(Ae.z),l=t.dot(Ae),c=e.dot(Ae),u=n.dot(Ae);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var hu=new V,zn=new M,_s=new M,et=class{constructor(t=new M,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):hu.setFromPoints(t).getCenter(n);let i=0;for(let r=0,s=t.length;r<s;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;zn.subVectors(t,this.center);let e=zn.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(zn,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(_s.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(zn.copy(t.center).add(_s)),this.expandByPoint(zn.copy(t.center).sub(_s))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},ne=new M,vs=new M,Di=new M,pe=new M,bs=new M,Ni=new M,Ms=new M,un=class{constructor(t=new M,e=new M(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ne)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ne.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ne.copy(this.origin).addScaledVector(this.direction,e),ne.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){vs.copy(t).add(e).multiplyScalar(.5),Di.copy(e).sub(t).normalize(),pe.copy(this.origin).sub(vs);let r=t.distanceTo(e)*.5,s=-this.direction.dot(Di),o=pe.dot(this.direction),l=-pe.dot(Di),c=pe.lengthSq(),u=Math.abs(1-s*s),f,h,d,p;if(u>0)if(f=s*l-o,h=s*o-l,p=r*u,f>=0)if(h>=-p)if(h<=p){let m=1/u;f*=m,h*=m,d=f*(f+s*h+2*o)+h*(s*f+h+2*l)+c}else h=r,f=Math.max(0,-(s*h+o)),d=-f*f+h*(h+2*l)+c;else h=-r,f=Math.max(0,-(s*h+o)),d=-f*f+h*(h+2*l)+c;else h<=-p?(f=Math.max(0,-(-s*r+o)),h=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+h*(h+2*l)+c):h<=p?(f=0,h=Math.min(Math.max(-r,-l),r),d=h*(h+2*l)+c):(f=Math.max(0,-(s*r+o)),h=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+h*(h+2*l)+c);else h=s>0?-r:r,f=Math.max(0,-(s*h+o)),d=-f*f+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(vs).addScaledVector(Di,h),d}intersectSphere(t,e){ne.subVectors(t.center,this.origin);let n=ne.dot(this.direction),i=ne.dot(ne)-n*n,r=t.radius*t.radius;if(i>r)return null;let s=Math.sqrt(r-i),o=n-s,l=n+s;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,s,o,l,c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,i=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,i=(t.min.x-h.x)*c),u>=0?(r=(t.min.y-h.y)*u,s=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,s=(t.min.y-h.y)*u),n>s||r>i||((r>n||isNaN(n))&&(n=r),(s<i||isNaN(i))&&(i=s),f>=0?(o=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,ne)!==null}intersectTriangle(t,e,n,i,r){bs.subVectors(e,t),Ni.subVectors(n,t),Ms.crossVectors(bs,Ni);let s=this.direction.dot(Ms),o;if(s>0){if(i)return null;o=1}else if(s<0)o=-1,s=-s;else return null;pe.subVectors(this.origin,t);let l=o*this.direction.dot(Ni.crossVectors(pe,Ni));if(l<0)return null;let c=o*this.direction.dot(bs.cross(pe));if(c<0||l+c>s)return null;let u=-o*pe.dot(Ms);return u<0?null:this.at(u/s,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},D=class a{constructor(t,e,n,i,r,s,o,l,c,u,f,h,d,p,m,g){a.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,s,o,l,c,u,f,h,d,p,m,g)}set(t,e,n,i,r,s,o,l,c,u,f,h,d,p,m,g){let x=this.elements;return x[0]=t,x[4]=e,x[8]=n,x[12]=i,x[1]=r,x[5]=s,x[9]=o,x[13]=l,x[2]=c,x[6]=u,x[10]=f,x[14]=h,x[3]=d,x[7]=p,x[11]=m,x[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new a().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/$e.setFromMatrixColumn(t,0).length(),r=1/$e.setFromMatrixColumn(t,1).length(),s=1/$e.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*s,e[9]=n[9]*s,e[10]=n[10]*s,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,s=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let h=s*u,d=s*f,p=o*u,m=o*f;e[0]=l*u,e[4]=-l*f,e[8]=c,e[1]=d+p*c,e[5]=h-m*c,e[9]=-o*l,e[2]=m-h*c,e[6]=p+d*c,e[10]=s*l}else if(t.order==="YXZ"){let h=l*u,d=l*f,p=c*u,m=c*f;e[0]=h+m*o,e[4]=p*o-d,e[8]=s*c,e[1]=s*f,e[5]=s*u,e[9]=-o,e[2]=d*o-p,e[6]=m+h*o,e[10]=s*l}else if(t.order==="ZXY"){let h=l*u,d=l*f,p=c*u,m=c*f;e[0]=h-m*o,e[4]=-s*f,e[8]=p+d*o,e[1]=d+p*o,e[5]=s*u,e[9]=m-h*o,e[2]=-s*c,e[6]=o,e[10]=s*l}else if(t.order==="ZYX"){let h=s*u,d=s*f,p=o*u,m=o*f;e[0]=l*u,e[4]=p*c-d,e[8]=h*c+m,e[1]=l*f,e[5]=m*c+h,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=s*l}else if(t.order==="YZX"){let h=s*l,d=s*c,p=o*l,m=o*c;e[0]=l*u,e[4]=m-h*f,e[8]=p*f+d,e[1]=f,e[5]=s*u,e[9]=-o*u,e[2]=-c*u,e[6]=d*f+p,e[10]=h-m*f}else if(t.order==="XZY"){let h=s*l,d=s*c,p=o*l,m=o*c;e[0]=l*u,e[4]=-f,e[8]=c*u,e[1]=h*f+m,e[5]=s*u,e[9]=d*f-p,e[2]=p*f-d,e[6]=o*u,e[10]=m*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(fu,t,du)}lookAt(t,e,n){let i=this.elements;return wt.subVectors(t,e),wt.lengthSq()===0&&(wt.z=1),wt.normalize(),me.crossVectors(n,wt),me.lengthSq()===0&&(Math.abs(n.z)===1?wt.x+=1e-4:wt.z+=1e-4,wt.normalize(),me.crossVectors(n,wt)),me.normalize(),Ui.crossVectors(wt,me),i[0]=me.x,i[4]=Ui.x,i[8]=wt.x,i[1]=me.y,i[5]=Ui.y,i[9]=wt.y,i[2]=me.z,i[6]=Ui.z,i[10]=wt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,s=n[0],o=n[4],l=n[8],c=n[12],u=n[1],f=n[5],h=n[9],d=n[13],p=n[2],m=n[6],g=n[10],x=n[14],y=n[3],_=n[7],v=n[11],b=n[15],S=i[0],E=i[4],w=i[8],A=i[12],C=i[1],P=i[5],T=i[9],R=i[13],I=i[2],L=i[6],N=i[10],z=i[14],Q=i[3],K=i[7],Pt=i[11],Bt=i[15];return r[0]=s*S+o*C+l*I+c*Q,r[4]=s*E+o*P+l*L+c*K,r[8]=s*w+o*T+l*N+c*Pt,r[12]=s*A+o*R+l*z+c*Bt,r[1]=u*S+f*C+h*I+d*Q,r[5]=u*E+f*P+h*L+d*K,r[9]=u*w+f*T+h*N+d*Pt,r[13]=u*A+f*R+h*z+d*Bt,r[2]=p*S+m*C+g*I+x*Q,r[6]=p*E+m*P+g*L+x*K,r[10]=p*w+m*T+g*N+x*Pt,r[14]=p*A+m*R+g*z+x*Bt,r[3]=y*S+_*C+v*I+b*Q,r[7]=y*E+_*P+v*L+b*K,r[11]=y*w+_*T+v*N+b*Pt,r[15]=y*A+_*R+v*z+b*Bt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],s=t[1],o=t[5],l=t[9],c=t[13],u=t[2],f=t[6],h=t[10],d=t[14],p=t[3],m=t[7],g=t[11],x=t[15];return p*(+r*l*f-i*c*f-r*o*h+n*c*h+i*o*d-n*l*d)+m*(+e*l*d-e*c*h+r*s*h-i*s*d+i*c*u-r*l*u)+g*(+e*c*f-e*o*d-r*s*f+n*s*d+r*o*u-n*c*u)+x*(-i*o*u-e*l*f+e*o*h+i*s*f-n*s*h+n*l*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],s=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=t[9],h=t[10],d=t[11],p=t[12],m=t[13],g=t[14],x=t[15],y=f*g*c-m*h*c+m*l*d-o*g*d-f*l*x+o*h*x,_=p*h*c-u*g*c-p*l*d+s*g*d+u*l*x-s*h*x,v=u*m*c-p*f*c+p*o*d-s*m*d-u*o*x+s*f*x,b=p*f*l-u*m*l-p*o*h+s*m*h+u*o*g-s*f*g,S=e*y+n*_+i*v+r*b;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/S;return t[0]=y*E,t[1]=(m*h*r-f*g*r-m*i*d+n*g*d+f*i*x-n*h*x)*E,t[2]=(o*g*r-m*l*r+m*i*c-n*g*c-o*i*x+n*l*x)*E,t[3]=(f*l*r-o*h*r-f*i*c+n*h*c+o*i*d-n*l*d)*E,t[4]=_*E,t[5]=(u*g*r-p*h*r+p*i*d-e*g*d-u*i*x+e*h*x)*E,t[6]=(p*l*r-s*g*r-p*i*c+e*g*c+s*i*x-e*l*x)*E,t[7]=(s*h*r-u*l*r+u*i*c-e*h*c-s*i*d+e*l*d)*E,t[8]=v*E,t[9]=(p*f*r-u*m*r-p*n*d+e*m*d+u*n*x-e*f*x)*E,t[10]=(s*m*r-p*o*r+p*n*c-e*m*c-s*n*x+e*o*x)*E,t[11]=(u*o*r-s*f*r-u*n*c+e*f*c+s*n*d-e*o*d)*E,t[12]=b*E,t[13]=(u*m*i-p*f*i+p*n*h-e*m*h-u*n*g+e*f*g)*E,t[14]=(p*o*i-s*m*i-p*n*l+e*m*l+s*n*g-e*o*g)*E,t[15]=(s*f*i-u*o*i+u*n*l-e*f*l-s*n*h+e*o*h)*E,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,s=t.x,o=t.y,l=t.z,c=r*s,u=r*o;return this.set(c*s+n,c*o-i*l,c*l+i*o,0,c*o+i*l,u*o+n,u*l-i*s,0,c*l-i*o,u*l+i*s,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,s){return this.set(1,n,r,0,t,1,s,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,s=e._y,o=e._z,l=e._w,c=r+r,u=s+s,f=o+o,h=r*c,d=r*u,p=r*f,m=s*u,g=s*f,x=o*f,y=l*c,_=l*u,v=l*f,b=n.x,S=n.y,E=n.z;return i[0]=(1-(m+x))*b,i[1]=(d+v)*b,i[2]=(p-_)*b,i[3]=0,i[4]=(d-v)*S,i[5]=(1-(h+x))*S,i[6]=(g+y)*S,i[7]=0,i[8]=(p+_)*E,i[9]=(g-y)*E,i[10]=(1-(h+m))*E,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,r=$e.set(i[0],i[1],i[2]).length(),s=$e.set(i[4],i[5],i[6]).length(),o=$e.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],Ot.copy(this);let c=1/r,u=1/s,f=1/o;return Ot.elements[0]*=c,Ot.elements[1]*=c,Ot.elements[2]*=c,Ot.elements[4]*=u,Ot.elements[5]*=u,Ot.elements[6]*=u,Ot.elements[8]*=f,Ot.elements[9]*=f,Ot.elements[10]*=f,e.setFromRotationMatrix(Ot),n.x=r,n.y=s,n.z=o,this}makePerspective(t,e,n,i,r,s,o=Ie){let l=this.elements,c=2*r/(e-t),u=2*r/(n-i),f=(e+t)/(e-t),h=(n+i)/(n-i),d,p;if(o===Ie)d=-(s+r)/(s-r),p=-2*s*r/(s-r);else if(o===Vs)d=-s/(s-r),p=-s*r/(s-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=p,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,s,o=Ie){let l=this.elements,c=1/(e-t),u=1/(n-i),f=1/(s-r),h=(e+t)*c,d=(n+i)*u,p,m;if(o===Ie)p=(s+r)*f,m=-2*f;else if(o===Vs)p=r*f,m=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-h,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=m,l[14]=-p,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},$e=new M,Ot=new D,fu=new M(0,0,0),du=new M(1,1,1),me=new M,Ui=new M,wt=new M,Lo=new D,Do=new rt,hn=class a{constructor(t=0,e=0,n=0,i=a.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],s=i[4],o=i[8],l=i[1],c=i[5],u=i[9],f=i[2],h=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(mt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-s,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-mt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(mt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-s,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-mt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-s,c));break;case"YZX":this._z=Math.asin(mt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-mt(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Lo.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Lo,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Do.setFromEuler(this),this.setFromQuaternion(Do,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hn.DEFAULT_ORDER="XYZ";var nr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},pu=0,No=new M,Je=new rt,ie=new D,Fi=new M,On=new M,mu=new M,gu=new rt,Uo=new M(1,0,0),Fo=new M(0,1,0),Bo=new M(0,0,1),zo={type:"added"},yu={type:"removed"},je={type:"childadded",child:null},Ss={type:"childremoved",child:null},ct=class a extends ln{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pu++}),this.uuid=xe(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let t=new M,e=new hn,n=new rt,i=new M(1,1,1);function r(){n.setFromEuler(e,!1)}function s(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(s),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new D},normalMatrix:{value:new U}}),this.matrix=new D,this.matrixWorld=new D,this.matrixAutoUpdate=a.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=a.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new nr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Je.setFromAxisAngle(t,e),this.quaternion.multiply(Je),this}rotateOnWorldAxis(t,e){return Je.setFromAxisAngle(t,e),this.quaternion.premultiply(Je),this}rotateX(t){return this.rotateOnAxis(Uo,t)}rotateY(t){return this.rotateOnAxis(Fo,t)}rotateZ(t){return this.rotateOnAxis(Bo,t)}translateOnAxis(t,e){return No.copy(t).applyQuaternion(this.quaternion),this.position.add(No.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Uo,t)}translateY(t){return this.translateOnAxis(Fo,t)}translateZ(t){return this.translateOnAxis(Bo,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ie.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Fi.copy(t):Fi.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),On.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ie.lookAt(On,Fi,this.up):ie.lookAt(Fi,On,this.up),this.quaternion.setFromRotationMatrix(ie),i&&(ie.extractRotation(i.matrixWorld),Je.setFromRotationMatrix(ie),this.quaternion.premultiply(Je.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(zo),je.child=t,this.dispatchEvent(je),je.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(yu),Ss.child=t,this.dispatchEvent(Ss),Ss.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ie.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ie.multiply(t.parent.matrixWorld)),t.applyMatrix4(ie),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(zo),je.child=t,this.dispatchEvent(je),je.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let s=this.children[n].getObjectByProperty(t,e);if(s!==void 0)return s}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,s=i.length;r<s;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(On,t,mu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(On,gu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let r=0,s=i.length;r<s;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=s(t.geometries),l=s(t.materials),c=s(t.textures),u=s(t.images),f=s(t.shapes),h=s(t.skeletons),d=s(t.animations),p=s(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function s(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};ct.DEFAULT_UP=new M(0,1,0);ct.DEFAULT_MATRIX_AUTO_UPDATE=!0;ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ht=new M,re=new M,Es=new M,se=new M,Qe=new M,tn=new M,Oo=new M,ws=new M,As=new M,Ts=new M,Rs=new cn,Cs=new cn,Ps=new cn,bt=class a{constructor(t=new M,e=new M,n=new M){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Ht.subVectors(t,e),i.cross(Ht);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Ht.subVectors(i,e),re.subVectors(n,e),Es.subVectors(t,e);let s=Ht.dot(Ht),o=Ht.dot(re),l=Ht.dot(Es),c=re.dot(re),u=re.dot(Es),f=s*c-o*o;if(f===0)return r.set(0,0,0),null;let h=1/f,d=(c*l-o*u)*h,p=(s*u-o*l)*h;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,se)===null?!1:se.x>=0&&se.y>=0&&se.x+se.y<=1}static getInterpolation(t,e,n,i,r,s,o,l){return this.getBarycoord(t,e,n,i,se)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,se.x),l.addScaledVector(s,se.y),l.addScaledVector(o,se.z),l)}static getInterpolatedAttribute(t,e,n,i,r,s){return Rs.setScalar(0),Cs.setScalar(0),Ps.setScalar(0),Rs.fromBufferAttribute(t,e),Cs.fromBufferAttribute(t,n),Ps.fromBufferAttribute(t,i),s.setScalar(0),s.addScaledVector(Rs,r.x),s.addScaledVector(Cs,r.y),s.addScaledVector(Ps,r.z),s}static isFrontFacing(t,e,n,i){return Ht.subVectors(n,e),re.subVectors(t,e),Ht.cross(re).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ht.subVectors(this.c,this.b),re.subVectors(this.a,this.b),Ht.cross(re).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return a.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return a.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return a.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return a.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return a.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,s,o;Qe.subVectors(i,n),tn.subVectors(r,n),ws.subVectors(t,n);let l=Qe.dot(ws),c=tn.dot(ws);if(l<=0&&c<=0)return e.copy(n);As.subVectors(t,i);let u=Qe.dot(As),f=tn.dot(As);if(u>=0&&f<=u)return e.copy(i);let h=l*f-u*c;if(h<=0&&l>=0&&u<=0)return s=l/(l-u),e.copy(n).addScaledVector(Qe,s);Ts.subVectors(t,r);let d=Qe.dot(Ts),p=tn.dot(Ts);if(p>=0&&d<=p)return e.copy(r);let m=d*c-l*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(tn,o);let g=u*p-d*f;if(g<=0&&f-u>=0&&d-p>=0)return Oo.subVectors(r,i),o=(f-u)/(f-u+(d-p)),e.copy(i).addScaledVector(Oo,o);let x=1/(g+m+h);return s=m*x,o=h*x,e.copy(n).addScaledVector(Qe,s).addScaledVector(tn,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},al={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ge={h:0,s:0,l:0},Bi={h:0,s:0,l:0};function Is(a,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?a+(t-a)*6*e:e<1/2?t:e<2/3?a+(t-a)*6*(2/3-e):a}var W=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Lt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,kt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=kt.workingColorSpace){return this.r=t,this.g=e,this.b=n,kt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=kt.workingColorSpace){if(t=au(t,1),e=mt(e,0,1),n=mt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,s=2*n-r;this.r=Is(s,r,t+1/3),this.g=Is(s,r,t),this.b=Is(s,r,t-1/3)}return kt.toWorkingColorSpace(this,i),this}setStyle(t,e=Lt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,s=i[1],o=i[2];switch(s){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],s=r.length;if(s===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(s===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Lt){let n=al[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=sn(t.r),this.g=sn(t.g),this.b=sn(t.b),this}copyLinearToSRGB(t){return this.r=ms(t.r),this.g=ms(t.g),this.b=ms(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Lt){return kt.fromWorkingColorSpace(dt.copy(this),t),Math.round(mt(dt.r*255,0,255))*65536+Math.round(mt(dt.g*255,0,255))*256+Math.round(mt(dt.b*255,0,255))}getHexString(t=Lt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=kt.workingColorSpace){kt.fromWorkingColorSpace(dt.copy(this),e);let n=dt.r,i=dt.g,r=dt.b,s=Math.max(n,i,r),o=Math.min(n,i,r),l,c,u=(o+s)/2;if(o===s)l=0,c=0;else{let f=s-o;switch(c=u<=.5?f/(s+o):f/(2-s-o),s){case n:l=(i-r)/f+(i<r?6:0);break;case i:l=(r-n)/f+2;break;case r:l=(n-i)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=kt.workingColorSpace){return kt.fromWorkingColorSpace(dt.copy(this),e),t.r=dt.r,t.g=dt.g,t.b=dt.b,t}getStyle(t=Lt){kt.fromWorkingColorSpace(dt.copy(this),t);let e=dt.r,n=dt.g,i=dt.b;return t!==Lt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ge),this.setHSL(ge.h+t,ge.s+e,ge.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ge),t.getHSL(Bi);let n=ds(ge.h,Bi.h,e),i=ds(ge.s,Bi.s,e),r=ds(ge.l,Bi.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},dt=new W;W.NAMES=al;var xu=0,Yn=class extends ln{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=xe(),this.name="",this.type="Material",this.blending=lo,this.side=on,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=uo,this.blendDst=ho,this.blendEquation=co,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new W(0,0,0),this.blendAlpha=0,this.depthFunc=Qi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Co,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Xe,this.stencilZFail=Xe,this.stencilZPass=Xe,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==lo&&(n.blending=this.blending),this.side!==on&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==uo&&(n.blendSrc=this.blendSrc),this.blendDst!==ho&&(n.blendDst=this.blendDst),this.blendEquation!==co&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Qi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Co&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Xe&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Xe&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Xe&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let s=[];for(let o in r){let l=r[o];delete l.metadata,s.push(l)}return s}if(e){let r=i(t.textures),s=i(t.images);r.length>0&&(n.textures=r),s.length>0&&(n.images=s)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},ke=class extends Yn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new W(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=$c,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},ae=_u();function _u(){let a=new ArrayBuffer(4),t=new Float32Array(a),e=new Uint32Array(a),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let r=new Uint32Array(2048),s=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,u=0;for(;!(c&8388608);)c<<=1,u-=8388608;c&=-8388609,u+=947912704,r[l]=c|u}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)s[l]=l<<23;s[31]=1199570944,s[32]=2147483648;for(let l=33;l<63;++l)s[l]=2147483648+(l-32<<23);s[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:s,offsetTable:o}}function vu(a){Math.abs(a)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),a=mt(a,-65504,65504),ae.floatView[0]=a;let t=ae.uint32View[0],e=t>>23&511;return ae.baseTable[e]+((t&8388607)>>ae.shiftTable[e])}function bu(a){let t=a>>10;return ae.uint32View[0]=ae.mantissaTable[ae.offsetTable[t]+(a&1023)]+ae.exponentTable[t],ae.floatView[0]}var ol={toHalfFloat:vu,fromHalfFloat:bu},it=new M,zi=new X,Y=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Hs,this.updateRanges=[],this.gpuType=tr,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)zi.fromBufferAttribute(this,e),zi.applyMatrix3(t),this.setXY(e,zi.x,zi.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)it.fromBufferAttribute(this,e),it.applyMatrix3(t),this.setXYZ(e,it.x,it.y,it.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)it.fromBufferAttribute(this,e),it.applyMatrix4(t),this.setXYZ(e,it.x,it.y,it.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)it.fromBufferAttribute(this,e),it.applyNormalMatrix(t),this.setXYZ(e,it.x,it.y,it.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)it.fromBufferAttribute(this,e),it.transformDirection(t),this.setXYZ(e,it.x,it.y,it.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Xt(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=G(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Xt(e,this.array)),e}setX(t,e){return this.normalized&&(e=G(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Xt(e,this.array)),e}setY(t,e){return this.normalized&&(e=G(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Xt(e,this.array)),e}setZ(t,e){return this.normalized&&(e=G(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Xt(e,this.array)),e}setW(t,e){return this.normalized&&(e=G(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=G(e,this.array),n=G(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=G(e,this.array),n=G(n,this.array),i=G(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=G(e,this.array),n=G(n,this.array),i=G(i,this.array),r=G(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Hs&&(t.usage=this.usage),t}};var Ys=class extends Y{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ks=class extends Y{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var an=class extends Y{constructor(t,e,n){super(new Float32Array(t),e,n)}},Mu=0,It=new D,ks=new ct,en=new M,At=new V,Hn=new V,at=new M,Nt=class a extends ln{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mu++}),this.uuid=xe(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ou(t)?Ks:Ys)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new U().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return It.makeRotationFromQuaternion(t),this.applyMatrix4(It),this}rotateX(t){return It.makeRotationX(t),this.applyMatrix4(It),this}rotateY(t){return It.makeRotationY(t),this.applyMatrix4(It),this}rotateZ(t){return It.makeRotationZ(t),this.applyMatrix4(It),this}translate(t,e,n){return It.makeTranslation(t,e,n),this.applyMatrix4(It),this}scale(t,e,n){return It.makeScale(t,e,n),this.applyMatrix4(It),this}lookAt(t){return ks.lookAt(t),ks.updateMatrix(),this.applyMatrix4(ks.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(en).negate(),this.translate(en.x,en.y,en.z),this}setFromPoints(t){let e=[];for(let n=0,i=t.length;n<i;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new an(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new V);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new M(-1/0,-1/0,-1/0),new M(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];At.setFromBufferAttribute(r),this.morphTargetsRelative?(at.addVectors(this.boundingBox.min,At.min),this.boundingBox.expandByPoint(at),at.addVectors(this.boundingBox.max,At.max),this.boundingBox.expandByPoint(at)):(this.boundingBox.expandByPoint(At.min),this.boundingBox.expandByPoint(At.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new et);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new M,1/0);return}if(t){let n=this.boundingSphere.center;if(At.setFromBufferAttribute(t),e)for(let r=0,s=e.length;r<s;r++){let o=e[r];Hn.setFromBufferAttribute(o),this.morphTargetsRelative?(at.addVectors(At.min,Hn.min),At.expandByPoint(at),at.addVectors(At.max,Hn.max),At.expandByPoint(at)):(At.expandByPoint(Hn.min),At.expandByPoint(Hn.max))}At.getCenter(n);let i=0;for(let r=0,s=t.count;r<s;r++)at.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(at));if(e)for(let r=0,s=e.length;r<s;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)at.fromBufferAttribute(o,c),l&&(en.fromBufferAttribute(t,c),at.add(en)),i=Math.max(i,n.distanceToSquared(at))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Y(new Float32Array(4*n.count),4));let s=this.getAttribute("tangent"),o=[],l=[];for(let w=0;w<n.count;w++)o[w]=new M,l[w]=new M;let c=new M,u=new M,f=new M,h=new X,d=new X,p=new X,m=new M,g=new M;function x(w,A,C){c.fromBufferAttribute(n,w),u.fromBufferAttribute(n,A),f.fromBufferAttribute(n,C),h.fromBufferAttribute(r,w),d.fromBufferAttribute(r,A),p.fromBufferAttribute(r,C),u.sub(c),f.sub(c),d.sub(h),p.sub(h);let P=1/(d.x*p.y-p.x*d.y);isFinite(P)&&(m.copy(u).multiplyScalar(p.y).addScaledVector(f,-d.y).multiplyScalar(P),g.copy(f).multiplyScalar(d.x).addScaledVector(u,-p.x).multiplyScalar(P),o[w].add(m),o[A].add(m),o[C].add(m),l[w].add(g),l[A].add(g),l[C].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let w=0,A=y.length;w<A;++w){let C=y[w],P=C.start,T=C.count;for(let R=P,I=P+T;R<I;R+=3)x(t.getX(R+0),t.getX(R+1),t.getX(R+2))}let _=new M,v=new M,b=new M,S=new M;function E(w){b.fromBufferAttribute(i,w),S.copy(b);let A=o[w];_.copy(A),_.sub(b.multiplyScalar(b.dot(A))).normalize(),v.crossVectors(S,A);let P=v.dot(l[w])<0?-1:1;s.setXYZW(w,_.x,_.y,_.z,P)}for(let w=0,A=y.length;w<A;++w){let C=y[w],P=C.start,T=C.count;for(let R=P,I=P+T;R<I;R+=3)E(t.getX(R+0)),E(t.getX(R+1)),E(t.getX(R+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Y(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);let i=new M,r=new M,s=new M,o=new M,l=new M,c=new M,u=new M,f=new M;if(t)for(let h=0,d=t.count;h<d;h+=3){let p=t.getX(h+0),m=t.getX(h+1),g=t.getX(h+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,m),s.fromBufferAttribute(e,g),u.subVectors(s,r),f.subVectors(i,r),u.cross(f),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,m),c.fromBufferAttribute(n,g),o.add(u),l.add(u),c.add(u),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(m,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)i.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),s.fromBufferAttribute(e,h+2),u.subVectors(s,r),f.subVectors(i,r),u.cross(f),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)at.fromBufferAttribute(t,e),at.normalize(),t.setXYZ(e,at.x,at.y,at.z)}toNonIndexed(){function t(o,l){let c=o.array,u=o.itemSize,f=o.normalized,h=new c.constructor(l.length*u),d=0,p=0;for(let m=0,g=l.length;m<g;m++){o.isInterleavedBufferAttribute?d=l[m]*o.data.stride+o.offset:d=l[m]*u;for(let x=0;x<u;x++)h[p++]=c[d++]}return new Y(h,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new a,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let u=0,f=c.length;u<f;u++){let h=c[u],d=t(h,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let s=this.groups;for(let o=0,l=s.length;o<l;o++){let c=s[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let f=0,h=c.length;f<h;f++){let d=c[f];u.push(d.toJSON(t.data))}u.length>0&&(i[l]=u,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let s=this.groups;s.length>0&&(t.data.groups=JSON.parse(JSON.stringify(s)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let i=t.attributes;for(let c in i){let u=i[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],f=r[c];for(let h=0,d=f.length;h<d;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let s=t.groups;for(let c=0,u=s.length;c<u;c++){let f=s[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ho=new D,Te=new un,Oi=new et,Vo=new M,Hi=new M,Vi=new M,Gi=new M,Ls=new M,Wi=new M,Go=new M,Xi=new M,Rt=class extends ct{constructor(t=new Nt,e=new ke){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=i.length;r<s;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,s=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){Wi.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=o[l],f=r[l];u!==0&&(Ls.fromBufferAttribute(f,t),s?Wi.addScaledVector(Ls,u):Wi.addScaledVector(Ls.sub(e),u))}e.add(Wi)}return e}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Oi.copy(n.boundingSphere),Oi.applyMatrix4(r),Te.copy(t.ray).recast(t.near),!(Oi.containsPoint(Te.origin)===!1&&(Te.intersectSphere(Oi,Vo)===null||Te.origin.distanceToSquared(Vo)>(t.far-t.near)**2))&&(Ho.copy(r).invert(),Te.copy(t.ray).applyMatrix4(Ho),!(n.boundingBox!==null&&Te.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Te)))}_computeIntersections(t,e,n){let i,r=this.geometry,s=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(s))for(let p=0,m=h.length;p<m;p++){let g=h[p],x=s[g.materialIndex],y=Math.max(g.start,d.start),_=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let v=y,b=_;v<b;v+=3){let S=o.getX(v),E=o.getX(v+1),w=o.getX(v+2);i=Yi(this,x,t,n,c,u,f,S,E,w),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),m=Math.min(o.count,d.start+d.count);for(let g=p,x=m;g<x;g+=3){let y=o.getX(g),_=o.getX(g+1),v=o.getX(g+2);i=Yi(this,s,t,n,c,u,f,y,_,v),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(s))for(let p=0,m=h.length;p<m;p++){let g=h[p],x=s[g.materialIndex],y=Math.max(g.start,d.start),_=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let v=y,b=_;v<b;v+=3){let S=v,E=v+1,w=v+2;i=Yi(this,x,t,n,c,u,f,S,E,w),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),m=Math.min(l.count,d.start+d.count);for(let g=p,x=m;g<x;g+=3){let y=g,_=g+1,v=g+2;i=Yi(this,s,t,n,c,u,f,y,_,v),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function Su(a,t,e,n,i,r,s,o){let l;if(t.side===$n?l=n.intersectTriangle(s,r,i,!0,o):l=n.intersectTriangle(i,r,s,t.side===on,o),l===null)return null;Xi.copy(o),Xi.applyMatrix4(a.matrixWorld);let c=e.ray.origin.distanceTo(Xi);return c<e.near||c>e.far?null:{distance:c,point:Xi.clone(),object:a}}function Yi(a,t,e,n,i,r,s,o,l,c){a.getVertexPosition(o,Hi),a.getVertexPosition(l,Vi),a.getVertexPosition(c,Gi);let u=Su(a,t,e,n,Hi,Vi,Gi,Go);if(u){let f=new M;bt.getBarycoord(Go,Hi,Vi,Gi,f),i&&(u.uv=bt.getInterpolatedAttribute(i,o,l,c,f,new X)),r&&(u.uv1=bt.getInterpolatedAttribute(r,o,l,c,f,new X)),s&&(u.normal=bt.getInterpolatedAttribute(s,o,l,c,f,new M),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new M,materialIndex:0};bt.getNormal(Hi,Vi,Gi,h.normal),u.face=h,u.barycoord=f}return u}function Eu(a){let t={};for(let e in a){t[e]={};for(let n in a[e]){let i=a[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function vt(a){let t={};for(let e=0;e<a.length;e++){let n=Eu(a[e]);for(let i in n)t[i]=n[i]}return t}var qs=class extends ct{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new D,this.projectionMatrix=new D,this.projectionMatrixInverse=new D,this.coordinateSystem=Ie}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}};var Ds=new M,wu=new M,Au=new U,Dt=class{constructor(t=new M(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Ds.subVectors(n,e).cross(wu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Ds),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Au.getNormalMatrix(t),i=this.coplanarPoint(Ds).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Re=new et,Ki=new M,fn=class{constructor(t=new Dt,e=new Dt,n=new Dt,i=new Dt,r=new Dt,s=new Dt){this.planes=[t,e,n,i,r,s]}set(t,e,n,i,r,s){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(s),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ie){let n=this.planes,i=t.elements,r=i[0],s=i[1],o=i[2],l=i[3],c=i[4],u=i[5],f=i[6],h=i[7],d=i[8],p=i[9],m=i[10],g=i[11],x=i[12],y=i[13],_=i[14],v=i[15];if(n[0].setComponents(l-r,h-c,g-d,v-x).normalize(),n[1].setComponents(l+r,h+c,g+d,v+x).normalize(),n[2].setComponents(l+s,h+u,g+p,v+y).normalize(),n[3].setComponents(l-s,h-u,g-p,v-y).normalize(),n[4].setComponents(l-o,h-f,g-m,v-_).normalize(),e===Ie)n[5].setComponents(l+o,h+f,g+m,v+_).normalize();else if(e===Vs)n[5].setComponents(o,f,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Re.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Re.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Re)}intersectsSprite(t){return Re.center.set(0,0,0),Re.radius=.7071067811865476,Re.applyMatrix4(t.matrixWorld),this.intersectsSphere(Re)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Ki.x=i.normal.x>0?t.max.x:t.min.x,Ki.y=i.normal.y>0?t.max.y:t.min.y,Ki.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Ki)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Tu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ru=`#ifdef USE_ALPHAHASH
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
#endif`,Cu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Pu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Iu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ku=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Lu=`#ifdef USE_AOMAP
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
#endif`,Du=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Nu=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Uu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Fu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Bu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,zu=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ou=`#ifdef USE_IRIDESCENCE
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
#endif`,Hu=`#ifdef USE_BUMPMAP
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
#endif`,Vu=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Gu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Yu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ku=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Zu=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,$u=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,Ju=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,ju=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Qu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,th=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,eh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,nh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ih="gl_FragColor = linearToOutputTexel( gl_FragColor );",rh=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,sh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,ah=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,oh=`#ifdef USE_ENVMAP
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
#endif`,lh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ch=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,uh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fh=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,dh=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ph=`#ifdef USE_GRADIENTMAP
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
}`,mh=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,gh=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,yh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xh=`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#endif`,_h=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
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
	#endif
#endif`,vh=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,bh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Mh=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Eh=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,wh=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
	vec3 f0 = material.specularColor;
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Ah=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Th=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Rh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ch=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ph=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ih=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kh=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Dh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Nh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Uh=`#if defined( USE_POINTS_UV )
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
#endif`,Fh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Bh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,zh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Oh=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Hh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vh=`#ifdef USE_MORPHTARGETS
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
#endif`,Gh=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wh=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Xh=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Yh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Zh=`#ifdef USE_NORMALMAP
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
#endif`,$h=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Jh=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,jh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Qh=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ef=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,nf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,sf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,af=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,of=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,lf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,cf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,uf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,hf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,ff=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,df=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,pf=`#ifdef USE_SKINNING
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
#endif`,mf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,gf=`#ifdef USE_SKINNING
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
#endif`,yf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,xf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_f=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,vf=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,bf=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Mf=`#ifdef USE_TRANSMISSION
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
#endif`,Sf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ef=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Af=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Tf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rf=`uniform sampler2D t2D;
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
}`,Cf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pf=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,If=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lf=`#include <common>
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
}`,Df=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Nf=`#define DISTANCE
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
}`,Uf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Ff=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Bf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zf=`uniform float scale;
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
}`,Of=`uniform vec3 diffuse;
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
}`,Hf=`#include <common>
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
}`,Vf=`uniform vec3 diffuse;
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
}`,Gf=`#define LAMBERT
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
}`,Wf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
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
}`,Xf=`#define MATCAP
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
}`,Yf=`#define MATCAP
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
}`,Kf=`#define NORMAL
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
}`,qf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Zf=`#define PHONG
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
}`,$f=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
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
}`,Jf=`#define STANDARD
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
}`,jf=`#define STANDARD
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
#include <packing>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,Qf=`#define TOON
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
}`,td=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,ed=`uniform float size;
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
}`,nd=`uniform vec3 diffuse;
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
}`,id=`#include <common>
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
}`,rd=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,sd=`uniform float rotation;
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
}`,ad=`uniform vec3 diffuse;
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
}`,F={alphahash_fragment:Tu,alphahash_pars_fragment:Ru,alphamap_fragment:Cu,alphamap_pars_fragment:Pu,alphatest_fragment:Iu,alphatest_pars_fragment:ku,aomap_fragment:Lu,aomap_pars_fragment:Du,batching_pars_vertex:Nu,batching_vertex:Uu,begin_vertex:Fu,beginnormal_vertex:Bu,bsdfs:zu,iridescence_fragment:Ou,bumpmap_pars_fragment:Hu,clipping_planes_fragment:Vu,clipping_planes_pars_fragment:Gu,clipping_planes_pars_vertex:Wu,clipping_planes_vertex:Xu,color_fragment:Yu,color_pars_fragment:Ku,color_pars_vertex:qu,color_vertex:Zu,common:$u,cube_uv_reflection_fragment:Ju,defaultnormal_vertex:ju,displacementmap_pars_vertex:Qu,displacementmap_vertex:th,emissivemap_fragment:eh,emissivemap_pars_fragment:nh,colorspace_fragment:ih,colorspace_pars_fragment:rh,envmap_fragment:sh,envmap_common_pars_fragment:ah,envmap_pars_fragment:oh,envmap_pars_vertex:lh,envmap_physical_pars_fragment:_h,envmap_vertex:ch,fog_vertex:uh,fog_pars_vertex:hh,fog_fragment:fh,fog_pars_fragment:dh,gradientmap_pars_fragment:ph,lightmap_pars_fragment:mh,lights_lambert_fragment:gh,lights_lambert_pars_fragment:yh,lights_pars_begin:xh,lights_toon_fragment:vh,lights_toon_pars_fragment:bh,lights_phong_fragment:Mh,lights_phong_pars_fragment:Sh,lights_physical_fragment:Eh,lights_physical_pars_fragment:wh,lights_fragment_begin:Ah,lights_fragment_maps:Th,lights_fragment_end:Rh,logdepthbuf_fragment:Ch,logdepthbuf_pars_fragment:Ph,logdepthbuf_pars_vertex:Ih,logdepthbuf_vertex:kh,map_fragment:Lh,map_pars_fragment:Dh,map_particle_fragment:Nh,map_particle_pars_fragment:Uh,metalnessmap_fragment:Fh,metalnessmap_pars_fragment:Bh,morphinstance_vertex:zh,morphcolor_vertex:Oh,morphnormal_vertex:Hh,morphtarget_pars_vertex:Vh,morphtarget_vertex:Gh,normal_fragment_begin:Wh,normal_fragment_maps:Xh,normal_pars_fragment:Yh,normal_pars_vertex:Kh,normal_vertex:qh,normalmap_pars_fragment:Zh,clearcoat_normal_fragment_begin:$h,clearcoat_normal_fragment_maps:Jh,clearcoat_pars_fragment:jh,iridescence_pars_fragment:Qh,opaque_fragment:tf,packing:ef,premultiplied_alpha_fragment:nf,project_vertex:rf,dithering_fragment:sf,dithering_pars_fragment:af,roughnessmap_fragment:of,roughnessmap_pars_fragment:lf,shadowmap_pars_fragment:cf,shadowmap_pars_vertex:uf,shadowmap_vertex:hf,shadowmask_pars_fragment:ff,skinbase_vertex:df,skinning_pars_vertex:pf,skinning_vertex:mf,skinnormal_vertex:gf,specularmap_fragment:yf,specularmap_pars_fragment:xf,tonemapping_fragment:_f,tonemapping_pars_fragment:vf,transmission_fragment:bf,transmission_pars_fragment:Mf,uv_pars_fragment:Sf,uv_pars_vertex:Ef,uv_vertex:wf,worldpos_vertex:Af,background_vert:Tf,background_frag:Rf,backgroundCube_vert:Cf,backgroundCube_frag:Pf,cube_vert:If,cube_frag:kf,depth_vert:Lf,depth_frag:Df,distanceRGBA_vert:Nf,distanceRGBA_frag:Uf,equirect_vert:Ff,equirect_frag:Bf,linedashed_vert:zf,linedashed_frag:Of,meshbasic_vert:Hf,meshbasic_frag:Vf,meshlambert_vert:Gf,meshlambert_frag:Wf,meshmatcap_vert:Xf,meshmatcap_frag:Yf,meshnormal_vert:Kf,meshnormal_frag:qf,meshphong_vert:Zf,meshphong_frag:$f,meshphysical_vert:Jf,meshphysical_frag:jf,meshtoon_vert:Qf,meshtoon_frag:td,points_vert:ed,points_frag:nd,shadow_vert:id,shadow_frag:rd,sprite_vert:sd,sprite_frag:ad},k={common:{diffuse:{value:new W(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new U}},envmap:{envMap:{value:null},envMapRotation:{value:new U},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new U}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new U}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new U},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new U},normalScale:{value:new X(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new U},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new U}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new U}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new U}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new W(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new W(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0},uvTransform:{value:new U}},sprite:{diffuse:{value:new W(16777215)},opacity:{value:1},center:{value:new X(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}}},Wo={basic:{uniforms:vt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.fog]),vertexShader:F.meshbasic_vert,fragmentShader:F.meshbasic_frag},lambert:{uniforms:vt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.fog,k.lights,{emissive:{value:new W(0)}}]),vertexShader:F.meshlambert_vert,fragmentShader:F.meshlambert_frag},phong:{uniforms:vt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.fog,k.lights,{emissive:{value:new W(0)},specular:{value:new W(1118481)},shininess:{value:30}}]),vertexShader:F.meshphong_vert,fragmentShader:F.meshphong_frag},standard:{uniforms:vt([k.common,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.roughnessmap,k.metalnessmap,k.fog,k.lights,{emissive:{value:new W(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:F.meshphysical_vert,fragmentShader:F.meshphysical_frag},toon:{uniforms:vt([k.common,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.gradientmap,k.fog,k.lights,{emissive:{value:new W(0)}}]),vertexShader:F.meshtoon_vert,fragmentShader:F.meshtoon_frag},matcap:{uniforms:vt([k.common,k.bumpmap,k.normalmap,k.displacementmap,k.fog,{matcap:{value:null}}]),vertexShader:F.meshmatcap_vert,fragmentShader:F.meshmatcap_frag},points:{uniforms:vt([k.points,k.fog]),vertexShader:F.points_vert,fragmentShader:F.points_frag},dashed:{uniforms:vt([k.common,k.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:F.linedashed_vert,fragmentShader:F.linedashed_frag},depth:{uniforms:vt([k.common,k.displacementmap]),vertexShader:F.depth_vert,fragmentShader:F.depth_frag},normal:{uniforms:vt([k.common,k.bumpmap,k.normalmap,k.displacementmap,{opacity:{value:1}}]),vertexShader:F.meshnormal_vert,fragmentShader:F.meshnormal_frag},sprite:{uniforms:vt([k.sprite,k.fog]),vertexShader:F.sprite_vert,fragmentShader:F.sprite_frag},background:{uniforms:{uvTransform:{value:new U},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:F.background_vert,fragmentShader:F.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new U}},vertexShader:F.backgroundCube_vert,fragmentShader:F.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:F.cube_vert,fragmentShader:F.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:F.equirect_vert,fragmentShader:F.equirect_frag},distanceRGBA:{uniforms:vt([k.common,k.displacementmap,{referencePosition:{value:new M},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:F.distanceRGBA_vert,fragmentShader:F.distanceRGBA_frag},shadow:{uniforms:vt([k.lights,k.fog,{color:{value:new W(0)},opacity:{value:1}}]),vertexShader:F.shadow_vert,fragmentShader:F.shadow_frag}};Wo.physical={uniforms:vt([Wo.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new U},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new U},clearcoatNormalScale:{value:new X(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new U},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new U},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new U},sheen:{value:0},sheenColor:{value:new W(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new U},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new U},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new U},transmissionSamplerSize:{value:new X},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new U},attenuationDistance:{value:0},attenuationColor:{value:new W(0)},specularColor:{value:new W(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new U},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new U},anisotropyVector:{value:new X},anisotropyMap:{value:null},anisotropyMapTransform:{value:new U}}]),vertexShader:F.meshphysical_vert,fragmentShader:F.meshphysical_frag};var Zs=class extends qs{constructor(t=-1,e=1,n=1,i=-1,r=.1,s=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=s,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,s){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,s=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,s=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,s,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Pe=(1+Math.sqrt(5))/2,nn=1/Pe,am=[new M(-Pe,nn,0),new M(Pe,nn,0),new M(-nn,0,Pe),new M(nn,0,Pe),new M(0,Pe,-nn),new M(0,Pe,nn),new M(-1,1,-1),new M(1,1,-1),new M(-1,1,1),new M(1,1,1)];var om=new Float32Array(16),lm=new Float32Array(9),cm=new Float32Array(4);var ir=class extends Yn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=iu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}};var um={[fo]:po,[mo]:xo,[go]:_o,[Qi]:yo,[po]:fo,[xo]:mo,[_o]:go,[yo]:Qi};var Le=class extends ct{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Kn=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Hs,this.updateRanges=[],this.version=0,this.uuid=xe()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=xe()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=xe()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},xt=new M,qn=class a{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)xt.fromBufferAttribute(this,e),xt.applyMatrix4(t),this.setXYZ(e,xt.x,xt.y,xt.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)xt.fromBufferAttribute(this,e),xt.applyNormalMatrix(t),this.setXYZ(e,xt.x,xt.y,xt.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)xt.fromBufferAttribute(this,e),xt.transformDirection(t),this.setXYZ(e,xt.x,xt.y,xt.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Xt(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=G(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=G(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=G(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=G(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=G(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Xt(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Xt(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Xt(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Xt(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=G(e,this.array),n=G(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=G(e,this.array),n=G(n,this.array),i=G(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=G(e,this.array),n=G(n,this.array),i=G(i,this.array),r=G(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new Y(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new a(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var _e=class extends Tt{constructor(t=null,e=1,n=1,i,r,s,o,l,c=Mo,u=Mo,f,h){super(null,s,o,l,c,u,i,r,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var oe=class extends Y{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},rn=new D,Xo=new D,qi=[],Yo=new V,od=new D,Vn=new Rt,Gn=new et,De=class extends Rt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new oe(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,od)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new V),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,rn),Yo.copy(t.boundingBox).applyMatrix4(rn),this.boundingBox.union(Yo)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new et),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,rn),Gn.copy(t.boundingSphere).applyMatrix4(rn),this.boundingSphere.union(Gn)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,s=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[s+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Vn.geometry=this.geometry,Vn.material=this.material,Vn.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gn.copy(this.boundingSphere),Gn.applyMatrix4(n),t.ray.intersectsSphere(Gn)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,rn),Xo.multiplyMatrices(n,rn),Vn.matrixWorld=Xo,Vn.raycast(t,qi);for(let s=0,o=qi.length;s<o;s++){let l=qi[s];l.instanceId=r,l.object=this,e.push(l)}qi.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new oe(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new _e(new Float32Array(i*this.count),i,this.count,eu,tr));let r=this.morphTexture.source.data.data,s=0;for(let c=0;c<n.length;c++)s+=n[c];let o=this.geometry.morphTargetsRelative?1:1-s,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};function ld(a,t){return a.z-t.z}function cd(a,t){return t.z-a.z}var $s=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,n){let i=this.pool,r=this.list;this.index>=i.length&&i.push({start:-1,count:-1,z:-1,index:-1});let s=i[this.index];r.push(s),this.index++,s.start=t.start,s.count=t.count,s.z=e,s.index=n}reset(){this.list.length=0,this.index=0}},ye=new D,Ns=new D,ud=new D,hd=new W(1,1,1),Ko=new D,Us=new fn,Zi=new V,Ce=new et,Wn=new M,qo=new M,fd=new M,Fs=new $s,pt=new Rt,$i=[];function dd(a,t,e=0){let n=t.itemSize;if(a.isInterleavedBufferAttribute||a.array.constructor!==t.array.constructor){let i=a.count;for(let r=0;r<i;r++)for(let s=0;s<n;s++)t.setComponent(r+e,s,a.getComponent(r,s))}else t.array.set(a.array,e*n);t.needsUpdate=!0}var rr=class extends Rt{get maxInstanceCount(){return this._maxInstanceCount}constructor(t,e,n=e*2,i){super(new Nt,i),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._drawInfo=[],this._availableInstanceIds=[],this._drawRanges=[],this._reservedRanges=[],this._bounds=[],this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=n,this._geometryInitialized=!1,this._geometryCount=0,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawInstances=null,this._visibilityChanged=!0,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),n=new _e(e,t,t,Xn,tr);this._matricesTexture=n}_initIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t),n=new _e(e,t,t,nu,tu);this._indirectTexture=n}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),n=new _e(e,t,t,Xn,tr);n.colorSpace=kt.workingColorSpace,this._colorsTexture=n}_initializeGeometry(t){let e=this.geometry,n=this._maxVertexCount,i=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in t.attributes){let s=t.getAttribute(r),{array:o,itemSize:l,normalized:c}=s,u=new o.constructor(n*l),f=new Y(u,l,c);e.setAttribute(r,f)}if(t.getIndex()!==null){let r=n>65535?new Uint32Array(i):new Uint16Array(i);e.setIndex(new Y(r,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('BatchedMesh: All geometries must consistently have "index".');for(let n in e.attributes){if(!t.hasAttribute(n))throw new Error(`BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let i=t.getAttribute(n),r=e.getAttribute(n);if(i.itemSize!==r.itemSize||i.normalized!==r.normalized)throw new Error("BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new V);let t=this.boundingBox,e=this._drawInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,ye),this.getBoundingBoxAt(r,Zi).applyMatrix4(ye),t.union(Zi)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new et);let t=this.boundingSphere,e=this._drawInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,ye),this.getBoundingSphereAt(r,Ce).applyMatrix4(ye),t.union(Ce)}}addInstance(t){if(this._drawInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:t},i=null;this._availableInstanceIds.length>0?(i=this._availableInstanceIds.pop(),this._drawInfo[i]=n):(i=this._drawInfo.length,this._drawInfo.push(n));let r=this._matricesTexture,s=r.image.data;ud.toArray(s,i*16),r.needsUpdate=!0;let o=this._colorsTexture;return o&&(hd.toArray(o.image.data,i*4),o.needsUpdate=!0),i}addGeometry(t,e=-1,n=-1){if(this._initializeGeometry(t),this._validateGeometry(t),this._drawInfo.length>=this._maxInstanceCount)throw new Error("BatchedMesh: Maximum item count reached.");let i={vertexStart:-1,vertexCount:-1,indexStart:-1,indexCount:-1},r=null,s=this._reservedRanges,o=this._drawRanges,l=this._bounds;this._geometryCount!==0&&(r=s[s.length-1]),e===-1?i.vertexCount=t.getAttribute("position").count:i.vertexCount=e,r===null?i.vertexStart=0:i.vertexStart=r.vertexStart+r.vertexCount;let c=t.getIndex(),u=c!==null;if(u&&(n===-1?i.indexCount=c.count:i.indexCount=n,r===null?i.indexStart=0:i.indexStart=r.indexStart+r.indexCount),i.indexStart!==-1&&i.indexStart+i.indexCount>this._maxIndexCount||i.vertexStart+i.vertexCount>this._maxVertexCount)throw new Error("BatchedMesh: Reserved space request exceeds the maximum buffer size.");let f=this._geometryCount;return this._geometryCount++,s.push(i),o.push({start:u?i.indexStart:i.vertexStart,count:-1}),l.push({boxInitialized:!1,box:new V,sphereInitialized:!1,sphere:new et}),this.setGeometryAt(f,t),f}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let n=this.geometry,i=n.getIndex()!==null,r=n.getIndex(),s=e.getIndex(),o=this._reservedRanges[t];if(i&&s.count>o.indexCount||e.attributes.position.count>o.vertexCount)throw new Error("BatchedMesh: Reserved space not large enough for provided geometry.");let l=o.vertexStart,c=o.vertexCount;for(let d in n.attributes){let p=e.getAttribute(d),m=n.getAttribute(d);dd(p,m,l);let g=p.itemSize;for(let x=p.count,y=c;x<y;x++){let _=l+x;for(let v=0;v<g;v++)m.setComponent(_,v,0)}m.needsUpdate=!0,m.addUpdateRange(l*g,c*g)}if(i){let d=o.indexStart;for(let p=0;p<s.count;p++)r.setX(d+p,l+s.getX(p));for(let p=s.count,m=o.indexCount;p<m;p++)r.setX(d+p,l);r.needsUpdate=!0,r.addUpdateRange(d,o.indexCount)}let u=this._bounds[t];e.boundingBox!==null?(u.box.copy(e.boundingBox),u.boxInitialized=!0):u.boxInitialized=!1,e.boundingSphere!==null?(u.sphere.copy(e.boundingSphere),u.sphereInitialized=!0):u.sphereInitialized=!1;let f=this._drawRanges[t],h=e.getAttribute("position");return f.count=i?s.count:h.count,this._visibilityChanged=!0,t}deleteInstance(t){let e=this._drawInfo;return t>=e.length||e[t].active===!1?this:(e[t].active=!1,this._availableInstanceIds.push(t),this._visibilityChanged=!0,this)}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let n=this._bounds[t],i=n.box,r=this.geometry;if(n.boxInitialized===!1){i.makeEmpty();let s=r.index,o=r.attributes.position,l=this._drawRanges[t];for(let c=l.start,u=l.start+l.count;c<u;c++){let f=c;s&&(f=s.getX(f)),i.expandByPoint(Wn.fromBufferAttribute(o,f))}n.boxInitialized=!0}return e.copy(i),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let n=this._bounds[t],i=n.sphere,r=this.geometry;if(n.sphereInitialized===!1){i.makeEmpty(),this.getBoundingBoxAt(t,Zi),Zi.getCenter(i.center);let s=r.index,o=r.attributes.position,l=this._drawRanges[t],c=0;for(let u=l.start,f=l.start+l.count;u<f;u++){let h=u;s&&(h=s.getX(h)),Wn.fromBufferAttribute(o,h),c=Math.max(c,i.center.distanceToSquared(Wn))}i.radius=Math.sqrt(c),n.sphereInitialized=!0}return e.copy(i),e}setMatrixAt(t,e){let n=this._drawInfo,i=this._matricesTexture,r=this._matricesTexture.image.data;return t>=n.length||n[t].active===!1?this:(e.toArray(r,t*16),i.needsUpdate=!0,this)}getMatrixAt(t,e){let n=this._drawInfo,i=this._matricesTexture.image.data;return t>=n.length||n[t].active===!1?null:e.fromArray(i,t*16)}setColorAt(t,e){this._colorsTexture===null&&this._initColorsTexture();let n=this._colorsTexture,i=this._colorsTexture.image.data,r=this._drawInfo;return t>=r.length||r[t].active===!1?this:(e.toArray(i,t*4),n.needsUpdate=!0,this)}getColorAt(t,e){let n=this._colorsTexture.image.data,i=this._drawInfo;return t>=i.length||i[t].active===!1?null:e.fromArray(n,t*4)}setVisibleAt(t,e){let n=this._drawInfo;return t>=n.length||n[t].active===!1||n[t].visible===e?this:(n[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){let e=this._drawInfo;return t>=e.length||e[t].active===!1?!1:e[t].visible}setGeometryIdAt(t,e){let n=this._drawInfo;return t>=n.length||n[t].active===!1||e<0||e>=this._geometryCount?null:(n[t].geometryIndex=e,this)}getGeometryIdAt(t){let e=this._drawInfo;return t>=e.length||e[t].active===!1?-1:e[t].geometryIndex}getGeometryRangeAt(t,e={}){if(t<0||t>=this._geometryCount)return null;let n=this._drawRanges[t];return e.start=n.start,e.count=n.count,e}raycast(t,e){let n=this._drawInfo,i=this._drawRanges,r=this.matrixWorld,s=this.geometry;pt.material=this.material,pt.geometry.index=s.index,pt.geometry.attributes=s.attributes,pt.geometry.boundingBox===null&&(pt.geometry.boundingBox=new V),pt.geometry.boundingSphere===null&&(pt.geometry.boundingSphere=new et);for(let o=0,l=n.length;o<l;o++){if(!n[o].visible||!n[o].active)continue;let c=n[o].geometryIndex,u=i[c];pt.geometry.setDrawRange(u.start,u.count),this.getMatrixAt(o,pt.matrixWorld).premultiply(r),this.getBoundingBoxAt(c,pt.geometry.boundingBox),this.getBoundingSphereAt(c,pt.geometry.boundingSphere),pt.raycast(t,$i);for(let f=0,h=$i.length;f<h;f++){let d=$i[f];d.object=this,d.batchId=o,e.push(d)}$i.length=0}pt.material=null,pt.geometry.index=null,pt.geometry.attributes={},pt.geometry.setDrawRange(0,1/0)}copy(t){return super.copy(t),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this._drawRanges=t._drawRanges.map(e=>({...e})),this._reservedRanges=t._reservedRanges.map(e=>({...e})),this._drawInfo=t._drawInfo.map(e=>({...e})),this._bounds=t._bounds.map(e=>({boxInitialized:e.boxInitialized,box:e.box.clone(),sphereInitialized:e.sphereInitialized,sphere:e.sphere.clone()})),this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._geometryCount=t._geometryCount,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){return this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this}onBeforeRender(t,e,n,i,r){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let s=i.getIndex(),o=s===null?1:s.array.BYTES_PER_ELEMENT,l=this._drawInfo,c=this._multiDrawStarts,u=this._multiDrawCounts,f=this._drawRanges,h=this.perObjectFrustumCulled,d=this._indirectTexture,p=d.image.data;h&&(Ko.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).multiply(this.matrixWorld),Us.setFromProjectionMatrix(Ko,t.coordinateSystem));let m=0;if(this.sortObjects){Ns.copy(this.matrixWorld).invert(),Wn.setFromMatrixPosition(n.matrixWorld).applyMatrix4(Ns),qo.set(0,0,-1).transformDirection(n.matrixWorld).transformDirection(Ns);for(let y=0,_=l.length;y<_;y++)if(l[y].visible&&l[y].active){let v=l[y].geometryIndex;this.getMatrixAt(y,ye),this.getBoundingSphereAt(v,Ce).applyMatrix4(ye);let b=!1;if(h&&(b=!Us.intersectsSphere(Ce)),!b){let S=fd.subVectors(Ce.center,Wn).dot(qo);Fs.push(f[v],S,y)}}let g=Fs.list,x=this.customSort;x===null?g.sort(r.transparent?cd:ld):x.call(this,g,n);for(let y=0,_=g.length;y<_;y++){let v=g[y];c[m]=v.start*o,u[m]=v.count,p[m]=v.index,m++}Fs.reset()}else for(let g=0,x=l.length;g<x;g++)if(l[g].visible&&l[g].active){let y=l[g].geometryIndex,_=!1;if(h&&(this.getMatrixAt(g,ye),this.getBoundingSphereAt(y,Ce).applyMatrix4(ye),_=!Us.intersectsSphere(Ce)),!_){let v=f[y];c[m]=v.start*o,u[m]=v.count,p[m]=g,m++}}d.needsUpdate=!0,this._multiDrawCount=m,this._visibilityChanged=!1}onBeforeShadow(t,e,n,i,r,s){this.onBeforeRender(t,null,i,r,s)}};var sr=class a extends Nt{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],s=[],o=[],l=[],c=new M,u=new X;s.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,h=3;f<=e;f++,h+=3){let d=n+f/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),s.push(c.x,c.y,c.z),o.push(0,0,1),u.x=(s[h]/t+1)/2,u.y=(s[h+1]/t+1)/2,l.push(u.x,u.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new an(s,3)),this.setAttribute("normal",new an(o,3)),this.setAttribute("uv",new an(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.segments,t.thetaStart,t.thetaLength)}};var ar=class extends Yn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new W(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new W(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ru,this.normalScale=new X(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Ji(a,t,e){return!a||!e&&a.constructor===t?a:typeof t.BYTES_PER_ELEMENT=="number"?new t(a):Array.prototype.slice.call(a)}function pd(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}var dn=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let s;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break t}s=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break t}s=n,n=0;break e}break n}for(;n<s;){let o=n+s>>>1;t<e[o]?s=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let s=0;s!==i;++s)e[s]=n[r+s];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Js=class extends dn{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:So,endingEnd:So}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,s=t+1,o=i[r],l=i[s];if(o===void 0)switch(this.getSettings_().endingStart){case Eo:r=t,o=2*e-n;break;case wo:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Eo:s=t,l=2*n-e;break;case wo:s=1,l=n+i[1]-i[0];break;default:s=t-1,l=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=s*u}interpolate_(t,e,n,i){let r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),m=p*p,g=m*p,x=-h*g+2*h*m-h*p,y=(1+h)*g+(-1.5-2*h)*m+(-.5+h)*p+1,_=(-1-d)*g+(1.5+d)*m+.5*p,v=d*g-d*m;for(let b=0;b!==o;++b)r[b]=x*s[u+b]+y*s[c+b]+_*s[l+b]+v*s[f+b];return r}},js=class extends dn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=(n-e)/(i-e),f=1-u;for(let h=0;h!==o;++h)r[h]=s[c+h]*f+s[l+h]*u;return r}},Qs=class extends dn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Vt=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ji(e,this.TimeBufferType),this.values=Ji(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ji(t.times,Array),values:Ji(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Qs(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new js(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Js(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case er:e=this.InterpolantFactoryMethodDiscrete;break;case zs:e=this.InterpolantFactoryMethodLinear;break;case fs:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return er;case this.InterpolantFactoryMethodLinear:return zs;case this.InterpolantFactoryMethodSmooth:return fs}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,r=0,s=i-1;for(;r!==i&&n[r]<t;)++r;for(;s!==-1&&n[s]>e;)--s;if(++s,r!==0||s!==i){r>=s&&(s=Math.max(s,1),r=s-1);let o=this.getValueSize();this.times=n.slice(r,s),this.values=this.values.slice(r*o,s*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let s=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(s!==null&&s>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,s),t=!1;break}s=l}if(i!==void 0&&pd(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===fs,r=t.length-1,s=1;for(let o=1;o<r;++o){let l=!1,c=t[o],u=t[o+1];if(c!==u&&(o!==1||c!==t[0]))if(i)l=!0;else{let f=o*n,h=f-n,d=f+n;for(let p=0;p!==n;++p){let m=e[f+p];if(m!==e[h+p]||m!==e[d+p]){l=!0;break}}}if(l){if(o!==s){t[s]=t[o];let f=o*n,h=s*n;for(let d=0;d!==n;++d)e[h+d]=e[f+d]}++s}}if(r>0){t[s]=t[r];for(let o=r*n,l=s*n,c=0;c!==n;++c)e[l+c]=e[o+c];++s}return s!==t.length?(this.times=t.slice(0,s),this.values=e.slice(0,s*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};Vt.prototype.TimeBufferType=Float32Array;Vt.prototype.ValueBufferType=Float32Array;Vt.prototype.DefaultInterpolation=zs;var Ne=class extends Vt{constructor(t,e,n){super(t,e,n)}};Ne.prototype.ValueTypeName="bool";Ne.prototype.ValueBufferType=Array;Ne.prototype.DefaultInterpolation=er;Ne.prototype.InterpolantFactoryMethodLinear=void 0;Ne.prototype.InterpolantFactoryMethodSmooth=void 0;var ta=class extends Vt{};ta.prototype.ValueTypeName="color";var ea=class extends Vt{};ea.prototype.ValueTypeName="number";var na=class extends dn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let u=c+o;c!==u;c+=4)rt.slerpFlat(r,0,s,c-o,s,c,l);return r}},or=class extends Vt{InterpolantFactoryMethodLinear(t){return new na(this.times,this.values,this.getValueSize(),t)}};or.prototype.ValueTypeName="quaternion";or.prototype.InterpolantFactoryMethodSmooth=void 0;var Ue=class extends Vt{constructor(t,e,n){super(t,e,n)}};Ue.prototype.ValueTypeName="string";Ue.prototype.ValueBufferType=Array;Ue.prototype.DefaultInterpolation=er;Ue.prototype.InterpolantFactoryMethodLinear=void 0;Ue.prototype.InterpolantFactoryMethodSmooth=void 0;var ia=class extends Vt{};ia.prototype.ValueTypeName="vector";var Zo={enabled:!1,files:{},add:function(a,t){this.enabled!==!1&&(this.files[a]=t)},get:function(a){if(this.enabled!==!1)return this.files[a]},remove:function(a){delete this.files[a]},clear:function(){this.files={}}},ra=class{constructor(t,e,n){let i=this,r=!1,s=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(u){o++,r===!1&&i.onStart!==void 0&&i.onStart(u,s,o),r=!0},this.itemEnd=function(u){s++,i.onProgress!==void 0&&i.onProgress(u,s,o),s===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,f){return c.push(u,f),this},this.removeHandler=function(u){let f=c.indexOf(u);return f!==-1&&c.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=c.length;f<h;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(u))return p}return null}}},md=new ra,Zn=class{constructor(t){this.manager=t!==void 0?t:md,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Zn.DEFAULT_MATERIAL_NAME="__DEFAULT";var sa=class extends Zn{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,s=Zo.get(t);if(s!==void 0)return r.manager.itemStart(t),setTimeout(function(){e&&e(s),r.manager.itemEnd(t)},0),s;let o=Gs("img");function l(){u(),Zo.add(t,this),e&&e(this),r.manager.itemEnd(t)}function c(f){u(),i&&i(f),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(t),o.src=t,o}};var lr=class extends Zn{constructor(t){super(t)}load(t,e,n,i){let r=new Tt,s=new sa(this.manager);return s.setCrossOrigin(this.crossOrigin),s.setPath(this.path),s.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},cr=class extends ct{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new W(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},ur=class extends cr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ct.DEFAULT_UP),this.updateMatrix(),this.groundColor=new W(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},Bs=new D,$o=new M,Jo=new M,aa=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new X(512,512),this.map=null,this.mapPass=null,this.matrix=new D,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fn,this._frameExtents=new X(1,1),this._viewportCount=1,this._viewports=[new cn(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;$o.setFromMatrixPosition(t.matrixWorld),e.position.copy($o),Jo.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Jo),e.updateMatrixWorld(),Bs.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Bs),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Bs)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var oa=class extends aa{constructor(){super(new Zs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},hr=class extends cr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ct.DEFAULT_UP),this.updateMatrix(),this.target=new ct,this.shadow=new oa}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var fa="\\[\\]\\.:\\/",gd=new RegExp("["+fa+"]","g"),da="[^"+fa+"]",yd="[^"+fa.replace("\\.","")+"]",xd=/((?:WC+[\/:])*)/.source.replace("WC",da),_d=/(WCOD+)?/.source.replace("WCOD",yd),vd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",da),bd=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",da),Md=new RegExp("^"+xd+_d+vd+bd+"$"),Sd=["material","materials","bones","map"],la=class{constructor(t,e,n){let i=n||$.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},$=class a{constructor(t,e,n){this.path=e,this.parsedPath=n||a.parseTrackName(e),this.node=a.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new a.Composite(t,e,n):new a(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(gd,"")}static parseTrackName(t){let e=Md.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Sd.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let s=0;s<r.length;s++){let o=r[s];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=a.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let s=t[i];if(s===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=s,this.propertyIndex=r}else s.fromArray!==void 0&&s.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=s):Array.isArray(s)?(l=this.BindingType.EntireArray,this.resolvedProperty=s):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};$.Composite=la;$.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};$.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};$.prototype.GetterByBindingType=[$.prototype._getValue_direct,$.prototype._getValue_array,$.prototype._getValue_arrayElement,$.prototype._getValue_toArray];$.prototype.SetterByBindingTypeAndVersioning=[[$.prototype._setValue_direct,$.prototype._setValue_direct_setNeedsUpdate,$.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[$.prototype._setValue_array,$.prototype._setValue_array_setNeedsUpdate,$.prototype._setValue_array_setMatrixWorldNeedsUpdate],[$.prototype._setValue_arrayElement,$.prototype._setValue_arrayElement_setNeedsUpdate,$.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[$.prototype._setValue_fromArray,$.prototype._setValue_fromArray_setNeedsUpdate,$.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var hm=new Float32Array(1);var jo=new D,pn=class{constructor(t,e,n=0,i=1/0){this.ray=new un(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new nr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return jo.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(jo),this}intersectObject(t,e=!0,n=[]){return ca(t,this,n,e),n.sort(Qo),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)ca(t[i],this,n,e);return n.sort(Qo),n}};function Qo(a,t){return a.distance-t.distance}function ca(a,t,e,n){let i=!0;if(a.layers.test(t.layers)&&a.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let r=a.children;for(let s=0,o=r.length;s<o;s++)ca(r[s],t,e,!0)}}var tl=new M,ji=new M,Mt=class{constructor(t=new M,e=new M){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){tl.subVectors(t,this.start),ji.subVectors(this.end,this.start);let n=ji.dot(ji),r=ji.dot(tl)/n;return e&&(r=mt(r,0,1)),r}closestPointToPoint(t,e,n){let i=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(i).add(this.start)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:fr}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=fr);var B=Math.PI/180,mr=5.6;var jn=-Math.PI/2,Qn={half:2.05,mid:1.55,side:1};var Ed=mr-.55,dr=-143*B,ll=4.45,cl=3.3;var ul=.2,le={a:172*B,r:4.15,out:1.05,hole:1.14,a0:-8*B,mouth:.8},wd=[4.5,6.5,2.5,.5,-1.5].map(a=>a*Math.PI/8),H=(a,t="kemer",e={})=>({a:a*B,w:1.75,uc:t,depth:2.3,top:2.55,y0:0,...e}),Ct=(a,t=1.2,e=.5)=>({a:a*B,w:t,d:e}),Ad=a=>H(a,"kemer",{w:1.35,depth:.75,top:2.75,y0:.42});var pr=" Bu kat\u0131n foto\u011Fraf\u0131 yok; d\xFCzen temsil\xEEdir.",gr=[{n:-1,name:"M\xFCze ma\u011Fazas\u0131 (alt kat)",plaster:!1,h:3.3,zemin:"parke",niches:[H(20,"kor",{depth:1.3}),H(90,"kor",{depth:1.3}),H(160,"kor",{depth:1.3})],slabs:[],items:[{id:"k-1-raf",kind:"raf",angle:55*B,solid:.9,name:"Hediyelik raflar",text:"Kat panosunda -1. kat m\xFCze ma\u011Fazas\u0131 olarak ge\xE7er: raflarda seramikler, kitaplar ve kutular."+pr},{id:"k-1-kilim",kind:"kilim",angle:126*B,solid:.85,name:"Dokuma dolab\u0131",text:"M\xFCze ma\u011Fazalar\u0131nda el dokumas\u0131 kilim ve yazmalar sat\u0131l\u0131r."+pr},{id:"k-1-raf2",kind:"raf",angle:-18*B,solid:.9,decor:!0,name:"Raf"},{id:"k-1-blok",kind:"blok",at:[.6,1.1],rot:.5,solid:.95,name:"Ta\u015F sergi blo\u011Fu",text:"\xDCst\xFCne dokuma serilmi\u015F mermer blok."+pr},{id:"k-1-sehpa",kind:"sehpa",at:[-2,1.4],rot:-.6,solid:.7,decor:!0,name:"Sehpa"}]},{n:0,name:"Giri\u015F",plaster:!1,h:3.5,zemin:"parke",niches:[H(90,"kapi",{w:2.2,top:3.3,depth:2.62}),H(25,"kor",{depth:1.2}),H(155,"kor",{depth:1.2})],slabs:[Ct(60),Ct(122)],items:[{id:"k0-gise",kind:"gise",at:[3.1,-.4],rot:-Math.PI/2,solid:.95,name:"Bilet kontrol\xFC",text:"Kuleye yandaki ta\u015F merdivenle \xE7\u0131k\u0131l\u0131p kap\u0131dan girilir; kap\u0131n\u0131n \xFCst\xFCnde mermer kitabe vard\u0131r. Giri\u015F hol\xFCn\xFCn i\xE7i foto\u011Fraflanmad\u0131, bu d\xFCzen temsil\xEEdir."},{id:"k0-turnike",kind:"turnike",at:[0,1.6],solid:0,decor:!0,name:"Turnike"},{id:"k0-pano",kind:"pano",angle:122*B,name:"Galata Kulesi",text:'Kule 1348\u2019de Cenevizliler taraf\u0131ndan "Christea Turris" (\u0130sa Kulesi) ad\u0131yla, Galata surlar\u0131n\u0131n en y\xFCksek noktas\u0131 olarak yap\u0131ld\u0131. Bug\xFCn K\xFClt\xFCr ve Turizm Bakanl\u0131\u011F\u0131\u2019na ba\u011Fl\u0131 bir m\xFCzedir.'},{id:"k0-kitabe",kind:"mermer",angle:60*B,name:"Kitabe",text:"Kulenin giri\u015F kap\u0131s\u0131n\u0131n \xFCst\xFCnde, Osmanl\u0131 d\xF6nemindeki onar\u0131m\u0131 anlatan mermer bir kitabe bulunur. Buradaki levha temsil\xEEdir, metni okunmaz."},{id:"k0-cikis",kind:"kapi",angle:Math.PI/2,decor:!0,name:"Meydana \xE7\u0131k",to:"meydan"}]},{n:1,name:"M\xFCze ma\u011Fazas\u0131",plaster:!1,h:3.4,zemin:"parke",niches:[H(-28,"kemer",{w:1.35,y0:1.15,top:2.65,depth:1.8}),H(42),H(98),H(186,"kor",{depth:1.1,w:1.5,top:2.2})],slabs:[],items:[{id:"k1-kilim",kind:"kilim",angle:152*B,solid:.85,name:"Kilim dolab\u0131",text:"Ah\u015Fap dolapta as\u0131l\u0131 kilim ve heybeler: Anadolu dokumalar\u0131ndan \xF6rnekler."},{id:"k1-aski",kind:"aski",at:[.15,-1.75],rot:0,solid:.45,name:"\u0130stanbul ti\u015F\xF6rtleri",text:'Asans\xF6rlerin \xF6n\xFCndeki ask\u0131da k\u0131rm\u0131z\u0131 "\u0130stanbul" ti\u015F\xF6rtleri as\u0131l\u0131d\u0131r.'},{id:"k1-raf",kind:"raf",angle:5*B,solid:.95,name:"Seramik raflar\u0131",text:"Ah\u015Fap ve \xE7elik raflarda seramik tabaklar, kitaplar ve kutular sergilenir."},{id:"k1-blok",kind:"blok",at:[2.05,.75],rot:.55,solid:.95,name:"Ta\u015F sergi blo\u011Fu",text:"Mermer bir blo\u011Fun \xFCst\xFCne ye\u015Fil bir dokuma serilmi\u015Ftir."},{id:"k1-sehpa",kind:"sehpa",at:[-1.75,.1],rot:.5,solid:.7,decor:!0,name:"Sehpa"},{id:"k1-manken",kind:"manken",at:[2.35,-2.95],rot:-.4,solid:.35,decor:!0,name:"Manken"}]},{n:2,name:"Sim\xFClasyon alan\u0131",plaster:!1,h:3.5,zemin:"parke",niches:[H(-30),H(24),H(136)],slabs:[],items:[{id:"k2-ekran",kind:"videoduvar",angle:80*B,r:4.55,name:"Hez\xE2rfen Ahmed \xC7elebi",text:"Evliya \xC7elebi\u2019ye g\xF6re Hez\xE2rfen Ahmed \xC7elebi 17. y\xFCzy\u0131lda kartal kanad\u0131na benzer kanatlarla Galata Kulesi\u2019nden atlay\u0131p \xDCsk\xFCdar\u2019a s\xFCz\xFCld\xFC. Olay\u0131 ba\u015Fka bir kaynak do\u011Frulamaz; bir efsane olarak anlat\u0131l\u0131r. Video duvar\u0131nda canland\u0131rmas\u0131 oynar."},{id:"k2-rasat",kind:"rasat",angle:172.5*B,name:"Rasathane d\xF6nemi",text:"16. y\xFCzy\u0131lda Takiy\xFCddin, III. Murad d\xF6neminde \u0130stanbul\u2019da bir rasathane kurdu. Kavisli masada usturlap, rubu tahtas\u0131 ve sekstant, arkas\u0131nda rasathaneyi g\xF6steren temsil\xEE bir minyat\xFCr yer al\u0131r. Kulenin bu d\xF6nemde g\xF6zlem i\xE7in kullan\u0131ld\u0131\u011F\u0131 iddia edilir; kesin de\u011Fildir."}]},{n:3,name:"S\xFCreli sergi alan\u0131",plaster:!1,h:3.5,zemin:"parke",niches:[H(-32,"kor",{depth:1.4}),H(68),H(118)],slabs:[],items:[{id:"k3-totem",kind:"totem",at:[0,.75],rot:Math.PI,solid:1,name:"Ge\xE7mi\u015Ften G\xFCn\xFCm\xFCze Galata Kulesi",text:"\u0130stanbul Kitapl\u0131\u011F\u0131 ar\u015Fivinden se\xE7ilen grav\xFCr ve foto\u011Fraflarla kulenin de\u011Fi\u015Fimi: Ceneviz d\xF6nemindeki k\xFClah, Osmanl\u0131 d\xF6neminde yang\u0131n g\xF6zetleme kulesi ve 1960\u2019lardaki onar\u0131m."},{id:"k3-gravur",kind:"izgara",angle:175*B,name:"Grav\xFCrler",text:'Tel \u0131zgaraya as\u0131l\u0131 grav\xFCrler Galata\u2019y\u0131 yabanc\u0131 gezginlerin g\xF6z\xFCnden g\xF6sterir. Aralar\u0131nda Eug\xE8ne Flandin\u2019in 1853 tarihli "Rue de Galata" resmi var; \xF6teki \xE7er\xE7eveler temsil\xEEdir.'},{id:"k3-tv",kind:"tv",angle:145*B,decor:!0,name:"Tan\u0131t\u0131m ekran\u0131"},{id:"k3-foto",kind:"askifoto",angle:14*B,name:"Eski g\xF6r\xFCnt\xFCler",text:"Tavandan tellerle as\u0131l\u0131 b\xFCy\xFCk siyah-beyaz g\xF6r\xFCnt\xFCler kuleyi ve \xE7evresini g\xF6sterir. (G\xF6r\xFCnt\xFCler temsil\xEEdir.)"}]},{n:4,name:"Galata ve surlar\u0131",plaster:!1,h:3.5,zemin:"parke",niches:[H(-34),H(90,"duvarresmi",{w:1.6,top:2.2}),H(172,"kemer",{depth:2.5})],slabs:[Ct(66,1.35),Ct(114,1.35),Ct(150,1.35),Ct(187,.95),Ct(28,1.9)],items:[{id:"k4-kitabe",kind:"kitabe",angle:150*B,name:"Ceneviz kitabeleri",text:"Galata surlar\u0131ndan gelen mermer kitabeler: \xFCstlerinde Ceneviz kalkanlar\u0131, Ceneviz podest\xE0lar\u0131n\u0131n armalar\u0131 ve Latince yaz\u0131tlar var. (Kabartmalar temsil\xEEdir.)"},{id:"k4-kitabe2",kind:"kitabe",angle:187*B,decor:!0,name:"Kitabe"},{id:"k4-amfora",kind:"amfora",angle:172*B,r:5.75,solid:.6,name:"Amforalar",text:"Tu\u011Fla tonozlu ni\u015Fte, siyah \xE7elik bir \xE7er\xE7eveye as\u0131l\u0131 be\u015F amfora. Amforalar zeytinya\u011F\u0131 ve \u015Farap ta\u015F\u0131mada kullan\u0131l\u0131rd\u0131."},{id:"k4-zincir",kind:"zincir",angle:Math.PI/2,r:4.3,name:"Hali\xE7 zinciri",text:"Bizans, Hali\xE7\u2019in a\u011Fz\u0131n\u0131 dev bir zincirle kapat\u0131rd\u0131. 1453\u2019te Fatih Sultan Mehmet gemileri karadan y\xFCr\xFCterek zinciri a\u015Ft\u0131. Sergide zincirden bir par\xE7a bulunur."},{id:"k4-harita",kind:"harita",angle:66*B,decor:!0,name:"Hali\xE7 haritas\u0131"},{id:"k4-metin",kind:"pano",angle:114*B,decor:!0,name:"Hali\xE7 Zinciri",text:"Hali\xE7\u2019in giri\u015Fi, Bizans d\xF6neminde Galata ile kar\u015F\u0131 k\u0131y\u0131 aras\u0131na gerilen bir zincirle kapat\u0131l\u0131rd\u0131. 1453 ku\u015Fatmas\u0131nda Osmanl\u0131 gemileri karadan y\xFCr\xFCt\xFClerek Hali\xE7\u2019e indirildi."},{id:"k4-dock",kind:"dock",angle:-8*B,solid:.75,name:"Docks et Ateliers kitabesi",text:'"Docks et Ateliers du Haut Bosphore, 20 D\xE9cembre 1912" yazan mermer kitabe: Bo\u011Faz\u2019daki bir tersane ve at\xF6lye \u015Firketinin kurulu\u015Funu anar.'},{id:"k4-pano",kind:"pano",angle:28*B,name:"Galata ve Ceneviz d\xF6nemi",text:"Galata, 1267\u2019den 1453\u2019e kadar Ceneviz kolonisiydi. Cenevizliler b\xF6lgeyi surlarla \xE7evirdi; kule bu surlar\u0131n en y\xFCksek noktas\u0131yd\u0131."}]},{n:5,name:"\u0130stanbul ve Galata",plaster:!1,h:3.5,zemin:"parke",niches:[H(-32),H(12,"yuvarlak"),H(56),H(100,"yuvarlak"),H(144),H(190,"yuvarlak")],slabs:[Ct(-10,.95,.75),Ct(34,.95,.75),Ct(78,.95,.75),Ct(122,.95,.75),Ct(167,.95,.75)],items:[{id:"k5-vitrin1",kind:"vitrin",angle:122*B,r:4.4,solid:.55,name:"S\u0131rl\u0131 k\xE2se ve tabaklar",text:"S\u0131rl\u0131 seramik k\xE2se ve tabaklar; ortadaki ye\u015Fil-kahve kaz\u0131ma bezeli k\xE2se, Bizans d\xF6neminin sgrafitto tekni\u011Fini g\xF6sterir. (Par\xE7alar temsil\xEEdir.)"},{id:"k5-vitrin2",kind:"vitrin",angle:78*B,r:4.4,solid:.55,name:"Bizans ve Ceneviz kaplar\u0131",text:"K\xFC\xE7\xFCk amfora, testi, ya\u011F kandilleri ve sikkeler: liman kentinin g\xFCnl\xFCk hayat\u0131ndan izler. (Par\xE7alar temsil\xEEdir.)"},{id:"k5-vitrin3",kind:"vitrin",angle:34*B,r:4.4,solid:.55,name:"Osmanl\u0131 d\xF6nemi",text:"\xC7i\xE7ek bezeli tabak, ibrik, kahve fincanlar\u0131 ve pi\u015Fmi\u015F toprak l\xFCleler (\xE7ubuk a\u011F\u0131zlar\u0131). Galata\u2019n\u0131n yan\u0131 ba\u015F\u0131ndaki Tophane, l\xFCle yap\u0131m\u0131yla \xFCnl\xFCyd\xFC. (Par\xE7alar temsil\xEEdir.)"},{id:"k5-vitrin4",kind:"vitrin",angle:-10*B,r:4.4,solid:.55,name:"Cam ve \xE7ini par\xE7alar\u0131",text:"Cam \u015Fi\u015Fe ve bardaklar, k\u0131r\u0131k duvar \xE7inileri ve bir \u015Famdan. (Par\xE7alar temsil\xEEdir.)"},{id:"k5-bank",kind:"bank",angle:205*B,r:3.35,rot:0,solid:.75,decor:!0,name:"Bank"}]},{n:6,name:"Ge\xE7i\u015F alan\u0131",plaster:!0,h:3.3,zemin:"parke",niches:[H(-30,"kemer",{depth:1.4}),H(15,"kemer",{depth:1.4}),H(60,"kemer",{depth:1.4}),H(120,"kemer",{depth:1.4}),H(165,"kemer",{depth:1.4})],slabs:[Ct(90,1.7,.4)],items:[{id:"k6-pano",kind:"pano",angle:90*B,name:"Yang\u0131n kulesi",text:"Osmanl\u0131 d\xF6neminde kule, \u0130stanbul\u2019da yang\u0131n g\xF6zetleme kulesi olarak kullan\u0131ld\u0131; 1794 ve 1831 yang\u0131nlar\u0131nda hasar g\xF6rd\xFC."+pr},{id:"k6-bank",kind:"bank",at:[2.3,1.9],rot:-.75,solid:.75,decor:!0,name:"Bank"},{id:"k6-bank2",kind:"bank",at:[-2.3,1.9],rot:.75,solid:.75,decor:!0,name:"Bank"}]},{n:7,name:"\u0130stanbul maketi",plaster:!0,h:4.4,zemin:"balik",niches:[-47,-22,3,28,53,78,103,128,153,178].map(Ad),slabs:[],items:[{id:"k7-maket",kind:"maket",at:[.55,.75],solid:2,name:"\u0130stanbul maketi",text:"Pleksiglas perdeyle \xE7evrili b\xFCy\xFCk yuvarlak maket, tarihi yar\u0131maday\u0131, Hali\xE7\u2019i ve Galata\u2019y\u0131 g\xF6sterir. \xC7evresindeki dokunmatik ekranlarla yap\u0131lar se\xE7ilip tan\u0131t\u0131l\u0131r."},{id:"k7-sarmal",kind:"sarmal",angle:le.a,r:le.r,decor:!0,name:"Sarmal merdiven"},{id:"k7-durbun1",kind:"durbun",angle:28*B,r:4.95,solid:.25,decor:!0,name:"D\xFCrb\xFCn"},{id:"k7-durbun2",kind:"durbun",angle:78*B,r:4.95,solid:.25,decor:!0,name:"D\xFCrb\xFCn"},{id:"k7-durbun3",kind:"durbun",angle:128*B,r:4.95,solid:.25,decor:!0,name:"D\xFCrb\xFCn"},{id:"k7-bank1",kind:"bank",angle:53*B,r:4.35,solid:.7,decor:!0,name:"Bank"},{id:"k7-bank2",kind:"bank",angle:103*B,r:4.3,solid:.7,decor:!0,name:"Bank"}]},{n:8,name:"Seyir teras\u0131 salonu",plaster:!0,h:3.45,zemin:"balik",niches:[],slabs:[],items:[{id:"k8-sarmal",kind:"sarmal",angle:le.a,r:le.r,decor:!0,name:"Sarmal merdiven"},...[33.75,78.75,123.75,213.75].map((a,t)=>({id:`k8-bank${t}`,kind:"bank",angle:a*B,r:4.55,solid:.75,decor:!0,name:"Bank"}))]}],yr=a=>gr.find(t=>t.n===a)??gr[1],pm=[Math.cos(jn)*(mr-Qn.mid),Math.sin(jn)*(mr-Qn.mid)];function hl(a){if(a.at)return a.at;let t=a.angle??0,e=a.r??(a.kind==="kapi"?mr-.3:Ed);return[Math.cos(t)*e,Math.sin(t)*e]}var fl=.32;var mm={tx:-Math.sin(dr),tz:Math.cos(dr),cx:Math.cos(dr)*ll,cz:Math.sin(dr)*ll};var dl=[Math.cos(le.a)*le.r,Math.sin(le.a)*le.r];var xr={outerR:8.2,wall:3.75,height:66.9,terraceY:45},ym=xr.outerR-xr.wall,Yt={len:14,wid:6,h:4.2,eye:1.6},xm=[Yt.len/2-1.2,-Yt.len/2+2.2],_m=[{id:"ha\xE7",name:"K\u0131rm\u0131z\u0131 ha\xE7l\u0131 kalkan",pos:[-Yt.wid/2+.02,2.3,2.4],normal:[1,0,0],text:"Beyaz zemin \xFCzerine k\u0131rm\u0131z\u0131 ha\xE7 Cenova\u2019n\u0131n simgesiydi. Galata 13.\u201315. y\xFCzy\u0131llarda bir Ceneviz kolonisiydi; kule 1348\u2019de bu koloninin surlar\u0131n\u0131n par\xE7as\u0131 olarak yap\u0131ld\u0131."},{id:"kule",name:"Kule i\u015Faretli kalkan",pos:[Yt.wid/2-.02,1.7,-1.6],normal:[-1,0,0],text:"Cenevizliler yap\u0131ya \u201CChristea Turris\u201D (\u0130sa Kulesi) ad\u0131n\u0131 verdi. Kule, daha \xF6nceki bir Bizans kulesinin yerine g\xF6zetleme ve savunma i\xE7in in\u015Fa edildi."},{id:"gemi",name:"Gemi i\u015Faretli kalkan",pos:[.9,2.6,-Yt.len/2+.02],normal:[0,0,1],text:"Galata\u2019n\u0131n g\xFCc\xFC denizden geliyordu: liman, Hali\xE7 ve Bo\u011Faz ticareti. 16. y\xFCzy\u0131lda ise kule, Kas\u0131mpa\u015Fa tersanesinde \xE7al\u0131\u015Ft\u0131r\u0131lan esirler i\xE7in zindan olarak kullan\u0131ld\u0131."}];var vm={kind:"rect",minX:-Yt.wid/2+.4,maxX:Yt.wid/2-.4,minZ:-Yt.len/2+.4,maxZ:Yt.len/2-.4},bm=[-1.6,-Yt.len/2];var pa=6.55;var Td=.5,ml=xr.terraceY+Td;var pl=[-2.3,-1.2],Rm=Array.from({length:16},(a,t)=>(t-7.5)*Math.PI/8).filter(a=>a<pl[0]||a>pl[1]);var Cm=pa-.4;var Pm=[Math.cos(jn)*(pa-Qn.mid),Math.sin(jn)*(pa-Qn.mid)],Im=yr(8).items.filter(a=>a.solid).map(a=>{let[t,e]=hl(a);return{x:t,z:e,r:a.solid+fl}});var Rd=1,gl=a=>yr(a).h+ul,yl=new Map;{let a=Rd-gl(-1);for(let t of gr)yl.set(t.n,a),a+=gl(t.n)}var zm=ml-yl.get(8);var Om=cl/15,Hm=Math.PI*2;var qm=new W("#d9e6ef");var gt=32,Kt=["yuru","yuruRahat","yuruYasli","yuruTelefon","dur","arkada","telefon","foto","bak","konus","dinle","otur","oturKonus","isaret","kaldir","indir"],qt=a=>a.startsWith("yuru"),vl={kaldir:["dur","foto"],indir:["telefon","dur"]},bl=a=>a in vl,va=a=>(a=Math.max(0,Math.min(1,a)),a*a*(3-2*a)),Be=[-1,0,1,2,3,2,2,5,6,7,8,9,10,0,0,13,14,15,16,17,18],mn=Be.length,ma=.022,Ut=Math.PI/180,xl=Math.PI*2;function ga(a,t){let e=a.length,n=0;for(;n<e&&a[n][0]<=t;)n++;let i=m=>{let g=(m%e+e)%e;return[a[g][0]+Math.floor(m/e),a[g][1]]},r=i(n-2),s=i(n-1),o=i(n),l=i(n+1),c=(t-s[0])/(o[0]-s[0]),u=o[0]-s[0],f=(o[1]-r[1])/(o[0]-r[0])*u,h=(l[1]-s[1])/(l[0]-s[0])*u,d=c*c,p=d*c;return(2*p-3*d+1)*s[1]+(p-2*d+c)*f+(-2*p+3*d)*o[1]+(p-d)*h}var Cd=[[0,27],[.12,22],[.3,6],[.5,-12],[.62,-4],[.75,18],[.88,30]],Pd=[[0,4],[.12,16],[.3,7],[.42,6],[.55,24],[.7,60],[.82,42],[.94,6]],Id=[[0,18],[.07,1],[.15,0],[.38,0],[.5,-22],[.62,-52],[.74,-24],[.88,8]],ve=(a,t,e)=>new M(a,t,e).normalize(),_r=(a,t,e)=>new M(e*Math.sin(t*Ut),-Math.cos(a*Ut)*Math.cos(t*Ut),Math.sin(a*Ut)*Math.cos(t*Ut));function kd(a,t){let e=t*xl,n=Math.sin(e)*.8,i={kalcaYaw:0,kalcaRoll:0,kay:0,gogus:[2+n,0,0],bas:[0,0,0],kol:[[2,9],[2,9]],onkol:[[14,4],[14,4]],el:[null,null],uyluk:[[1,4],[1,4]],diz:[2,2],ayak:[0,0],parmak:[0,0]};if(qt(a)){let[s,o,l]=a==="yuru"?[1.18,1,3]:a==="yuruRahat"?[1.06,.7,2]:a==="yuruYasli"?[.84,.55,11]:[1,.6,5];for(let c of[0,1]){let u=(t+c*.5)%1,f=Math.cos(u*xl);i.uyluk[c]=[ga(Cd,u)*s,1.5],i.diz[c]=ga(Pd,u)*(.45+.55*s),i.ayak[c]=ga(Id,u)*Math.min(1,s),i.parmak[c]=u>.38&&u<.64?i.ayak[c]*.25:i.ayak[c],i.kol[c]=[-19*f*o-2,8],i.onkol[c]=[-19*f*o+16+(1-f)*9*o,3]}if(i.kalcaYaw=-5*Math.cos(e)*s,i.kalcaRoll=2.4*Math.sin(e),i.kay=.014*Math.sin(e),i.gogus=[l,5.5*Math.cos(e)*s,-1.2*Math.sin(e)],i.bas=[a==="yuruYasli"?4:0,0,0],a==="yuruTelefon"&&(i.tel=[38,.6,-.03],i.bas=[24,-4,0]),a==="yuruYasli")for(let c of[0,1]){let u=c?-1:1;i.kol[c]=[-30,16],i.onkol[c]=ve(-u*.78,-.5,-.34)}return i}let r=Math.sin(e);if(i.kay=.018+.006*r,i.kalcaRoll=-2.2,i.uyluk=[[1,3],[9,7]],i.diz=[1,14],i.ayak=[0,0],i.gogus=[1.5+n,2*r,1.6],i.bas=[2,7*Math.sin(e)+3*Math.sin(2*e),0],a==="arkada")for(let s of[0,1]){let o=s?-1:1;i.kol[s]=[-27,17],i.onkol[s]=ve(-o*.8,-.5,-.32)}if(a==="telefon"&&(i.tel=[40,.56,-.03],i.bas=[27,-4+2*r,0],i.kol[0]=[4,9],i.onkol[0]=[18,2]),a==="foto"&&(i.tel=[12-r,.6,-.04],i.gogus=[-4,0,0],i.bas=[-11+r,0,0],i.kol[0]=[6,10],i.onkol[0]=[24,2]),a==="bak"&&(i.gogus=[-4+n,3*r,0],i.bas=[-27+3*r,6*Math.sin(e+1),0]),a==="isaret"){let s=va((t-.08)/.16)*(1-va((t-.74)/.18));i.kol[1]=[2+76*s,9+5*s],i.onkol[1]=[14+72*s,4+6*s],i.bas=[2-7*s,-6*s+4*r*(1-s),0],i.gogus=[1.5+n,-5*s,1.6]}if(a==="konus"){let s=Math.sin(3*e)*.5+Math.sin(2*e+1)*.5;i.kol[1]=[20+8*s,12],i.onkol[1]=ve(.12-.2*s,.1+.28*s,.9),i.kol[0]=[8+4*Math.sin(2*e),10],i.onkol[0]=ve(-.25,-.35+.2*Math.sin(3*e+2),.85),i.bas=[3+5*Math.sin(3*e),6*r,2*Math.sin(2*e)],i.gogus=[3,3*Math.sin(2*e),0]}if(a==="dinle"&&(i.bas=[4+5*Math.max(0,Math.sin(3*e)),4*r,4],i.kol[0]=[10,8],i.onkol[0]=ve(-.6,.12,.72),i.kol[1]=[12,8],i.onkol[1]=ve(.62,.02,.76)),a==="otur"||a==="oturKonus"){i.kay=0,i.kalcaRoll=0,i.uyluk=[[82,6],[83,8]],i.diz=[84,74],i.gogus=[4+n,2*r,0],i.bas=[5,10*r,0];for(let s of[0,1]){let o=s?-1:1;i.kol[s]=[24,10],i.onkol[s]=ve(-o*.3,-.12,.94)}if(a==="oturKonus"){let s=Math.sin(3*e);i.kol[1]=[32+6*s,12],i.onkol[1]=ve(.15,.35+.25*s,.86),i.bas=[3+5*Math.sin(2*e),8*r,0]}}return i}var Ld=new M(0,.085,.1),ba=new M(1,0,0),Ml=new M(0,1,0),Dd=new M(0,0,1),ya=(a,t,e)=>new rt().setFromAxisAngle(Ml,t*Ut).multiply(new rt().setFromAxisAngle(ba,a*Ut)).multiply(new rt().setFromAxisAngle(Dd,e*Ut)),xa=a=>new M(a[0],a[1],a[2]),_l=(a,t)=>new rt().setFromRotationMatrix(new D().makeBasis(a.clone().cross(t),a,t));function Nd(a,t,e,n,i,r,s){let o=Ml.clone().addScaledVector(r,-r.y).normalize(),l=_l(o,r).multiply(_l(xa(n[1]),xa(n[2])).invert()),c=i.clone().sub(xa(n[0]).applyQuaternion(l)),u=a[8].distanceTo(a[10]),f=a[10].distanceTo(a[12]),h=c.clone().sub(t),d=Math.min(h.length(),(u+f)*.995);h.normalize();let p=Math.max(-1,Math.min(1,(u*u+d*d-f*f)/(2*u*d))),m=new M(-.42,-1,-.15).applyQuaternion(e);m.addScaledVector(h,-m.dot(h)).normalize();let g=h.clone().multiplyScalar(p).addScaledVector(m,Math.sqrt(1-p*p)),x=h.clone().multiplyScalar(d).addScaledVector(g,-u).normalize(),y=(E,w,A)=>e.clone().multiply(new rt().setFromUnitVectors(a[w].clone().sub(a[E]).normalize(),A.clone().applyQuaternion(e.clone().invert())));s[8]=y(8,10,g),s[10]=y(10,12,x),s[12]=l;let _=a[12].clone().sub(a[10]).normalize(),v=s[10].clone().invert().multiply(l),b=2*Math.atan2(new M(v.x,v.y,v.z).dot(_),v.w),S=Math.atan2(Math.sin(b),Math.cos(b));s[10].multiply(new rt().setFromAxisAngle(_,S*.55))}function Sl(a,t,e,n){let i=vl[t];if(!i)return _a(a,t,e,n);let r=_a(a,i[0],0,n),s=_a(a,i[1],0,n),o=va(e*gt/(gt-1)),l=a.map(f=>new M(f[0],f[1],f[2])),c=r.q.map((f,h)=>f.clone().slerp(s.q[h],o)),u=[r.p[0].clone().lerp(s.p[0],o).setY(0)];for(let f=1;f<Be.length;f++)u[f]=l[f].clone().sub(l[Be[f]]).applyQuaternion(c[Be[f]]).add(u[Be[f]]);return El(l,c,u)}function _a(a,t,e,n){let i=a.map(h=>new M(h[0],h[1],h[2])),r=kd(t,e),s=[],o=[],l=(h,d,p)=>new rt().setFromUnitVectors(i[d].clone().sub(i[h]).normalize(),p.clone().normalize()),c=ya(r.gogus[0],r.gogus[1],r.gogus[2]),u=ya(t.startsWith("otur")?-4:r.gogus[0]*.25,r.kalcaYaw,r.kalcaRoll);s[0]=u,s[1]=u.clone().slerp(c,.5),s[2]=c;let f=ya(r.bas[0],r.bas[1],r.bas[2]);s[3]=c.clone().slerp(f,.45),s[4]=f;for(let h of[0,1]){let d=h?-1:1,p=_r(r.kol[h][0],r.kol[h][1],d),m=r.onkol[h],g=m instanceof M?m:_r(m[0],m[1],d),x=r.el[h];s[5+h]=c,s[7+h]=c.clone().multiply(l(7+h,9+h,p)),s[9+h]=c.clone().multiply(l(9+h,11+h,g)),s[11+h]=x?c.clone().multiply(l(9+h,11+h,x)):s[9+h];let y=r.uyluk[h];s[13+h]=l(13+h,15+h,_r(y[0],y[1],d)),s[15+h]=l(15+h,17+h,_r(y[0]-r.diz[h],y[1]*.6,d)),s[17+h]=new rt().setFromAxisAngle(ba,-r.ayak[h]*Ut),s[19+h]=new rt().setFromAxisAngle(ba,-r.parmak[h]*Ut)}o[0]=new M(r.kay,0,i[0].z);for(let h=1;h<Be.length;h++){let d=Be[h];if(h===9&&n&&r.tel){let p=o[4].clone().add(Ld.clone().applyQuaternion(f)),[m,g,x]=r.tel,y=g*(i[8].distanceTo(i[10])+i[10].distanceTo(i[12])),_=new M(x,-Math.sin(m*Ut)*y,Math.cos(m*Ut)*y);Nd(i,o[8],c,n,p.clone().add(_),_.clone().normalize().negate(),s)}o[h]=i[h].clone().sub(i[d]).applyQuaternion(s[d]).add(o[d])}return El(i,s,o)}function El(a,t,e){let n=1/0,i=new M;for(let r of[0,1]){let s=17+r,o=19+r;n=Math.min(n,i.set(0,-ma-a[s].y,-.045).applyQuaternion(t[s]).add(e[s]).y,i.set(0,-ma-a[o].y,0).applyQuaternion(t[s]).add(e[o]).y,i.set(0,-ma-a[o].y,.05).applyQuaternion(t[o]).add(e[o]).y)}for(let r of e)r.y-=n;return{q:t,p:e,taban:n}}function vr(a,t){let e=n=>Sl(a,t,n).p[17].z;return(e(.14)-e(.36))/.22}function br(a,t,e){let n=new D,i=new M(1,1,1),r=new M,s=mn*3*4;Kt.forEach((o,l)=>{for(let c=0;c<gt;c++){let{q:u,p:f}=Sl(a,o,c/gt,e),h=(l*gt+c)*s;for(let d=0;d<mn;d++){r.set(-a[d][0],-a[d][1],-a[d][2]).applyQuaternion(u[d]).add(f[d]),n.compose(r,u[d],i);let p=n.elements,m=h+d*12;for(let g=0;g<3;g++)for(let x=0;x<4;x++)t(m+g*4+x,p[x*4+g])}}})}var Mr={ten:0,sac:1,ust:2,alt:3,ayak:4,sabit:5,aksan:6,telefon:7,canta:8},Sr=1/15e3;function Er(a){let t=new DataView(a).getUint32(0,!0),e=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,t))),n=4+t,i=(r,s)=>{let o=new r(a,n,s);return n+=Math.ceil(s*r.BYTES_PER_ELEMENT/4)*4,o};return{kemik:e.kemik,boy:e.boy,tel:e.tel,duzey:e.lod.map(([r,s])=>({pos:i(Int16Array,r*4),nor:i(Int8Array,r*4),uv:i(Uint16Array,r*2),kemik:i(Uint8Array,r*4),agirlik:i(Uint8Array,r*4),index:i(Uint16Array,s)}))}}var St=[{kadin:!1},{kadin:!1},{kadin:!0},{kadin:!0,uzun:!0},{kadin:!1},{kadin:!0,uzun:!0},{kadin:!1,yasli:!0},{kadin:!0,yasli:!0,uzun:!0},{kadin:!1},{kadin:!0,uzun:!0},{kadin:!1,cocuk:!0},{kadin:!0,cocuk:!0}],ti=[15251350,14262652,13209451,15780010,12090714,14659210,10118469],ei=[1905938,3022872,4599839,7031340,1183502,9069112],ni=[10197139,12170928,7828334],gn=[2834275,9187124,4156242,13483935,4013892,11879994,15130834,7047078,13074258,2369067,8018578,14200394,3110016,15855592,9719914,6713930,11123915,5522234],ii=[2767447,4085112,2303274,7232584,7633021,3227738,10128500,4934995],ri=[2761504,5913384,14999768,1776413,8014640,9407364],si=[9383738,2379898,13481356,3960405,8014456,7307071,3752526,14734016,3112840],ai=a=>()=>{a|=0,a=a+1831565813|0;let t=Math.imul(a^a>>>15,1|a);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},Cl=-1e4,yn=()=>({x:0,y:0,z:0,yaw:0,yol:0,klip:"dur",faz:0,klip2:"dur",yol2:0,faz2:0,pay:0}),ze=.6,wl=.45,wr=.75,Pl=(a,t)=>a/t+ze;function Ud(a,t,e){let n=t/(e-ze),i=n/ze;if(t<n*ze){let r=a/e;return t*r*r*(3-2*r)}return a<ze?i*a*a/2:a<e-ze?n*(a-ze/2):t-i*(e-a)**2/2}var Ar=a=>(a=Math.max(0,Math.min(1,a)),a*a*(3-2*a)),Al=a=>Math.atan2(Math.sin(a),Math.cos(a));function Ma(a,t,e){let n=[],i=a.length;return a.forEach((r,s)=>{let o={x0:r.x,z0:r.z,y0:r.y??0,x1:r.x,z1:r.z,y1:r.y??0,yaw0:r.yaw,yaw1:r.yaw,s0:0,s1:0,don:0};for(let u of r.yap)n.push({...o,...u});let l=a[(s+1)%i],c=Math.hypot(l.x-r.x,l.z-r.z);i>1&&c>.05&&n.push({...o,klip:e,sure:Pl(c,t),x1:l.x,z1:l.z,y1:l.y??0,yaw1:l.yaw,s1:c})}),Il(n)}function Sa(a,t,e,n){let i=[],r={x0:0,z0:0,y0:0,x1:0,z1:0,y1:0,yaw0:0,yaw1:0},s=[...n].sort((o,l)=>o.s-l.s);return s.forEach((o,l)=>{for(let u of o.yap)i.push({...r,...u,s0:o.s,s1:o.s,don:o.don});let c=l+1<s.length?s[l+1].s:s[0].s+2*a;i.push({...r,klip:e,sure:Pl(c-o.s,t),s0:o.s,s1:c,don:0})}),Il(i)}function Il(a){let t=[],e=0;for(let n of a)t.push(e),e+=n.sure;return{isler:a,bas:t,T:e}}var oi={foto:a=>[{klip:"dur",sure:1+a()*2},{klip:"kaldir",sure:1.1},{klip:"foto",sure:2.6+a()*2.4},{klip:"telefon",sure:1.8+a()*1.6},{klip:"indir",sure:.9},{klip:"bak",sure:1.6+a()*2}],bak:a=>[{klip:"bak",sure:3+a()*3},{klip:"dur",sure:1.5+a()*2}],goster:a=>[{klip:"dur",sure:1+a()*2},{klip:"isaret",sure:3.4+a()*1.4},{klip:"bak",sure:2+a()*2}],elArkada:a=>[{klip:"arkada",sure:4+a()*3},{klip:"bak",sure:2+a()*2}],mesaj:a=>[{klip:"dur",sure:1.5+a()*2},{klip:"indir",sure:1,ters:!0},{klip:"telefon",sure:4+a()*4},{klip:"indir",sure:.9}]},Tr=a=>a==="foto"||a==="mesaj";function Tl(a,t,e){let{pts:n,cum:i,L:r,ys:s}=a.yol,o=(t%(2*r)+2*r)%(2*r),l=o>r,c=l?2*r-o:o,u=(_,v=!1)=>{_=Math.min(Math.max(_,0),r);let b=1;for(;b<i.length-1&&i[b]<_;)b++;let S=(_-i[b-1])/(i[b]-i[b-1]||1);return v?[s[b-1]+(s[b]-s[b-1])*S,0]:[n[b-1][0]+(n[b][0]-n[b-1][0])*S,n[b-1][1]+(n[b][1]-n[b-1][1])*S]},f=u(c-.9),h=u(c+.9),d=u(c),p=Math.atan2(h[0]-f[0],h[1]-f[1]),m=.7,g=Math.min(o,Math.abs(o-r),2*r-o),x=l?Math.PI:0;if(g<m){let _=Math.abs(o-r)===g,v=_?(o-r)/m:o<r?o/m:(o-2*r)/m,b=.5+.5*Math.sin(v*Math.PI/2);x=_?Math.PI*b:Math.PI+Math.PI*b}e.yaw=p+x,e.yol=t;let y=a.yan??0;e.x=(f[0]+h[0]+2*d[0])/4+Math.cos(p)*y,e.z=(f[1]+h[1]+2*d[1])/4-Math.sin(p)*y,s&&(e.y=u(c,!0)[0])}var kl=(a,t)=>t/(5.5+a.faz%1*2)+a.faz,Rl=(a,t,e,n)=>bl(t.klip)?.96875*(t.ters?1-e/t.sure:e/t.sure):t.klip==="isaret"?Math.min(.999,e/t.sure):kl(a,n);function xn(a,t,e){if(e.x=a.x,e.y=0,e.z=a.z,e.yaw=a.yaw,e.yol=0,e.klip=a.klip,e.pay=0,e.faz=kl(a,t),a.canli)a.canli(t,e);else if(a.prog){let{isler:n,bas:i,T:r}=a.prog,s=((t+(a.yol?a.faz/Math.abs(a.hiz):a.faz*r))%r+r)%r,o=n.length-1;for(;o>0&&i[o]>s;)o--;let l=n[o],c=n[(o+n.length-1)%n.length],u=s-i[o],f=qt(l.klip),h=f?Ud(u,l.s1-l.s0,l.sure):0;if(e.klip=l.klip,e.faz=Rl(a,l,u,t),a.yol){Tl(a,l.s0+h,e);let d=g=>qt(g.klip)?0:g.don,p=d(c),m=d(l);e.yaw+=p+(m-p)*Ar(u/wr)}else{let d=f?h/(l.s1-l.s0):0;if(e.x=l.x0+(l.x1-l.x0)*d,e.y=l.y0+(l.y1-l.y0)*d,e.z=l.z0+(l.z1-l.z0)*d,e.yol=h,e.yaw=l.yaw0,f){let p=Math.atan2(l.x1-l.x0,l.z1-l.z0);e.yaw+=Al(p-l.yaw0)*Ar(u/wr),e.yaw+=Al(l.yaw1-p)*Ar((u-l.sure+wr)/wr)}}u<wl&&c.klip!==l.klip&&(e.pay=1-Ar(u/wl),e.klip2=c.klip,e.yol2=a.yol?c.s1:c.s1-c.s0,e.faz2=Rl(a,c,c.sure,t))}else if(a.rho){let n=a.faz+t*a.hiz/a.rho;e.x=Math.cos(n)*a.rho,e.z=Math.sin(n)*a.rho,e.yaw=Math.atan2(-Math.sin(n),Math.cos(n))+(a.hiz<0?Math.PI:0),e.yol=t*Math.abs(a.hiz)+a.faz}else a.yol&&Tl(a,t*a.hiz+a.faz,e);return e}var Ll=[["geruze","Geruze","butik","hendek",43.4,1,"B\xFCy\xFCk Hendek Cad. No: 4"],["medi-hediyelik","Medi Hediyelik","hediyelik","hendek",48.2,1,"B\xFCy\xFCk Hendek Cad. No: 4D"],["muma-aksesuar-galata","Muma Aksesuar Galata","taki","hendek",53,1,"B\xFCy\xFCk Hendek Cad. No: 4"],["louvell","Louvell","kafe","hendek",57.8,1,"B\xFCy\xFCk Hendek Cad. No: 4-C"],["rodinya-galata","Rodinya Galata","kafe","hendek",62.6,1,"B\xFCy\xFCk Hendek Cad. No: 4-b"],["asmalimescit-sanat-galerisi","Asmal\u0131mescit Sanat Galerisi","galeri","hendek",67.4,1,"B\xFCy\xFCk Hendek Cad. No: 4/1"],["maddie-s-cucina","Maddie's Cucina","restoran","hendek",72.2,1,"B\xFCy\xFCk Hendek Cad. No: 6A"],["kahve-limani-galata","Kahve Liman\u0131 Galata","kafe","hendek",77,1,"\u015Eahkulu Sok. No: 6A"],["rose-papillon","Rose Papillon","kafe","hendek",81.8,1,"B\xFCy\xFCk Hendek Cad. No: 8"],["yesil-rize-bufe","Ye\u015Fil Rize B\xFCfe","bufe","hendek",86.6,1,""],["milota-cafe","Milota Cafe","kafe","hendek",91.4,1,"B\xFCy\xFCk Hendek Cad. No: 12/A"],["sirin-firin","\u015Eirin F\u0131r\u0131n","firin","hendek",96.2,1,"B\xFCy\xFCk Hendek Cad. No: 16/A"],["nata-lisboa","Nata Lisboa","firin","hendek",101,1,""],["hezarfen-galata","Hezarfen Galata","kafe","hendek",49,-1,"B\xFCy\xFCk Hendek Cad. No: 11"],["vaa-coffee-galata","VAA Coffee Galata","kafe","hendek",55.4,-1,"B\xFCy\xFCk Hendek Cad."],["birinciler-elektrik","Birinciler Elektrik","elektrik","hendek",60.2,-1,"B\xFCy\xFCk Hendek Cad. No: 15/504"],["gallant-galata","Gallant Galata","kafe","hendek",65,-1,"B\xFCy\xFCk Hendek Cad. No: 15 /A"],["emir-elektromarket","Emir Elektromarket","elektrik","hendek",69.8,-1,"B\xFCy\xFCk Hendek Cad. No: 15/101 Kule \u0130\u015F Merkezi"],["migros-jet","Migros Jet","market","hendek",77,-1,"B\xFCy\xFCk Hendek Cad. No: 17"],["espressolab","Espressolab","kafe","hendek",81.8,-1,"B\xFCy\xFCk Hendek Cad. No: 9"],["viyana-kahvesi-galata","Viyana Kahvesi Galata","kafe","hendek",86.6,-1,"B\xFCy\xFCk Hendek Cad. No: 19/A"],["galiva-coffee-desserts","Galiva Coffee & Desserts","kafe","hendek",91.4,-1,"B\xFCy\xFCk Hendek Cad. No: 19/B"],["galata-kebapcisi","Galata Kebap\xE7\u0131s\u0131","restoran","hendek",96.2,-1,"B\xFCy\xFCk Hendek Cad."],["wuuxcoffee","WuuxCoffee","kafe","hendek",101,-1,"B\xFCy\xFCk Hendek Cad. No: 27/A"],["tower-pub","Tower Pub","bar","kule-sokak",26.4,1,"Galata Kulesi Sok. No: 4"],["erit-art-gallery","Erit Art Gallery","galeri","kule-sokak",31.2,1,"Galata Kulesi Sok. No: 6"],["imagine-kuafor","Imagine Kuaf\xF6r","kuafor","kule-sokak",36,1,"Galata Kulesi Sok. No: 6"],["lagalugacilar","Lagalugac\u0131lar","atolye","kule-sokak",40.8,1,"Galata Kulesi Sok. No: 8 No: 5"],["nardis-jazz-club","Nardis Jazz Club","bar","kule-sokak",45.6,1,"Galata Kulesi Sok. No: 8"],["ayla-bridal","Ayla Bridal","butik","kule-sokak",50.4,1,"Galata Kulesi Sok. No: 6"],["i-guru-cafe","I Guru Cafe","kafe","kule-sokak",55.2,1,"Galata Kulesi Sok. No: 10"],["nola-restaurant-istanbul","Nola Restaurant Istanbul","restoran","kule-sokak",60,1,"Galata Kulesi Sok. No: 10"],["il-cortile","Il Cortile","restoran","kule-sokak",81.2,1,"Galata Kulesi Sok. No: 14"],["ecole-st-pierre-hotel","Ecole St. Pierre Hotel","otel","kule-sokak",86,1,"Galata Kulesi Sok. No: 14"],["foot-therapy-galata","Foot Therapy Galata","kuafor","kule-sokak",26.4,-1,"Galata Kulesi Sok. No: 3"],["galata-iletisim","Galata \u0130leti\u015Fim","iletisim","kule-sokak",31.2,-1,"Galata Kulesi Sok. No: 3/C"],["ask-art-gallery","A\u015Fk Art Gallery","galeri","kule-sokak",36,-1,"Galata Kulesi Sok. No: 3"],["karma-atolye","Karma At\xF6lye","hediyelik","kule-sokak",40.8,-1,""],["dita-optik-lens","Dita Optik Lens","optik","kule-sokak",51.7,-1,"Galata Kulesi Sok. No: 9B"],["ilkay-jewelry","\u0130lkay Jewelry","taki","camekan",26.4,1,"Camekan Sok. No: 4B"],["otantik-cafe","Otantik Cafe","kafe","camekan",31.2,1,"Camekan Sok. No: 4"],["soul-of-anatolia","Soul of Anatolia","hediyelik","camekan",44.8,1,"Camekan Sok. No: 4J"],["linbutik-galata","Linbutik Galata","butik","camekan",50.7,1,"Camekan Sok. No: 4G"],["laroza-cafe","Lar\xF6za Cafe","kafe","camekan",57.2,1,"Camekan Sok. No: 10"],["f-b-culture","F&B Culture","kafe","camekan",62,1,"Camekan Sok. No: 6"],["we-handmade","We Handmade","hediyelik","camekan",66.8,1,"Camekan Sok. No: 10"],["galata-kebab-house","Galata Kebab House","restoran","camekan",71.6,1,"Camekan Sok. No: 10"],["atelier-du-francais","Atelier du Fran\xE7ais","galeri","camekan",76.4,1,"Camekan Sok. No: 10"],["lialucine","Lialucine","taki","camekan",81.2,1,"Camekan Sok. No: 4E"],["galata-konak-cafe","Galata Konak Cafe","kafe","camekan",86,1,"Hac\u0131 Ali Sok. No: 2"],["artena","Artena","taki","camekan",26.4,-1,"Camekan Sok. No: 1"],["dega-cam-sanat-atolyesi","Dega Cam Sanat At\xF6lyesi","cam","camekan",35.8,-1,"Camekan Sok. No: 1/C"],["pepo-s-galata","Pepo's Galata","restoran","camekan",40.6,-1,"Camekan Sok. No: 1/d"],["kaft","Kaft","butik","camekan",49.4,-1,""],["galata-leather","Galata Leather","deri","camekan",54.2,-1,"Camekan Sok. No: 3/B"],["oyalida-yazma","Oyal\u0131da Yazma","dokuma","camekan",59,-1,"Camekan Sok. No: 7"],["cafe-de-galata","Cafe De Galata","kafe","camekan",63.8,-1,"Camekan Sok. No: 7"],["mahal-art-galata","Mahal Art Galata","galeri","camekan",68.6,-1,"Camekan Sok. No: 5"],["postane","Postane","kafe","camekan",73.6,-1,"Camekan Sok. No: 9"],["eftalya-store","Eftalya Store","butik","camekan",86,-1,"Hac\u0131 Ali Sok. No: 3/A"],["gala-kokorec","Gala Kokore\xE7","bufe","yuksek-kaldirim",43,1,""],["art-nouveau-galata","Art Nouveau Galata","otel","yuksek-kaldirim",47.8,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 4"],["galata-pilavcisi","Galata Pilavc\u0131s\u0131","restoran","yuksek-kaldirim",52.6,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 5"],["ipek-klise","\u0130pek Kli\u015Fe","atolye","yuksek-kaldirim",57.4,1,""],["tarihi-eminonu-midyecisi","Tarihi Emin\xF6n\xFC Midyecisi","bufe","yuksek-kaldirim",62.2,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 14"],["cashmere-house","Cashmere House","dokuma","yuksek-kaldirim",67,1,""],["lampistan","Lampistan","lamba","yuksek-kaldirim",71.8,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 1/A"],["oses-cig-kofte","Oses \xC7i\u011F K\xF6fte","bufe","yuksek-kaldirim",76.6,1,""],["galata-lily-cafe","Galata Lily Cafe","kafe","yuksek-kaldirim",81.4,1,"L\xFCleci Hendek Cad. No: 69/A"],["cesme-art-cafe","\xC7e\u015Fme Art Cafe","kafe","yuksek-kaldirim",86.2,1,"L\xFCleci Hendek Cad. No: 76/A"],["eleni-vintage","Eleni Vintage","antika","yuksek-kaldirim",91,1,"L\xFCleci Hendek Cad. No: 67 / A"],["kubilay-muzik-galata","Kubilay M\xFCzik Galata","muzik","yuksek-kaldirim",43,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 1"],["simge-muzik-aletleri","Simge M\xFCzik Aletleri","muzik","yuksek-kaldirim",47.8,-1,"Galip Dede Cad."],["mua-cafe","Mua' Cafe","kafe","yuksek-kaldirim",52.6,-1,"Galip Dede Cad. No: 105A"],["the-gate-1341","The Gate 1341","bar","yuksek-kaldirim",57.4,-1,"Galip Dede Cad. No: 103/B"],["ekrem-ozkarpat-gitar-atolyesi","Ekrem \xD6zkarpat Gitar At\xF6lyesi","muzik","yuksek-kaldirim",62.2,-1,"Galip Dede Cad. No: 103"],["mooshu-co","Mooshu.co","butik","yuksek-kaldirim",67,-1,"Galip Dede Cad. No: 105"],["pop-up-coffee","Pop Up Coffee","kafe","yuksek-kaldirim",71.8,-1,"Galip Dede Cad. No: 105 b"],["galata-pop-up-store","Galata Pop Up Store","butik","yuksek-kaldirim",76.6,-1,"Galip Dede Cad. No: 105"],["mr-frog-s-record-store","Mr. Frog's Record Store","plak","yuksek-kaldirim",81.4,-1,"Galip Dede Cad. No: 103/A"],["espas-kitap","Espas Kitap","kitap","yuksek-kaldirim",86.2,-1,"Tatar Beyi Sok. No: 4"],["art-smyrna","Art Smyrna","restoran","yuksek-kaldirim",91,-1,"Tatar Beyi Sok. No: 3"],["soz-muzik-aletleri","S\xF6z M\xFCzik Aletleri","muzik","galip-dede",35.4,1,"Galip Dede Cad. No: 76B"],["turkcell-iletisim-merkezi","Turkcell \u0130leti\u015Fim Merkezi","iletisim","galip-dede",40.2,1,""],["greatness-cafe","Greatness Cafe","kafe","galip-dede",45,1,""],["luxus-galata","Luxus Galata","kuafor","galip-dede",49.8,1,"Galip Dede Cad. No: 97"],["tower-shop","Tower Shop","hediyelik","galip-dede",54.6,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 23/B"],["atlas-zimpara","Atlas Z\u0131mpara","atolye","galip-dede",59.4,1,"Galip Dede Cad. No: 99"],["gratis","Gratis","kozmetik","galip-dede",64.2,1,""],["kolay-cerceve","Kolay \xC7er\xE7eve","galeri","galip-dede",69,1,"Galip Dede Cad. No: 97A"],["yasemin-ozeri","Yasemin \xD6zeri","butik","galip-dede",73.8,1,"Galip Dede Cad. No: 93/B"],["amant-turc","Amant Turc","galeri","galip-dede",78.6,1,"Galip Dede Cad. No: 97A"],["galati-grand-bazaar","Galati Grand Bazaar","hediyelik","galip-dede",83.4,1,"Galip Dede Cad. No: 95"],["star-bufe","Star B\xFCfe","bufe","galip-dede",88.2,1,"Serdar-\u0131 Ekrem Cad. No: 2/A"],["aktas-sound","Akta\u015F Sound","muzik","galip-dede",93,1,"\u015Eahkap\u0131s\u0131 Sok. No: 6"],["sofie","SOFIE","butik","galip-dede",43.4,-1,"Galip Dede Cad. No: 93/B"],["egono-galata","Egono Galata","kafe","galip-dede",48.2,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 2/C"],["guney-restaurant","G\xFCney Restaurant","restoran","galip-dede",53,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 2"],["galista-restaurant-bar","Galista Restaurant Bar","restoran","galip-dede",57.8,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 2"],["hafiz-mustafa","Haf\u0131z Mustafa","tatli","galip-dede",62.6,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 2"],["tadim-bufe","Tad\u0131m B\xFCfe","bufe","galip-dede",67.4,-1,"Galip Dede Cad. No: 74"],["maza-accessories","Maza Accessories","taki","galip-dede",72.2,-1,"Serdar-i Ekrem Cad. No: 1"],["galata-70-leather","Galata 70 Leather","deri","galip-dede",77,-1,"Galip Dede Cad. No: 70"],["galata-towels","Galata Towels","dokuma","galip-dede",81.8,-1,"Galip Dede Cad. No: 60"],["mundo-novo-coffee","Mundo Novo Coffee","kafe","galip-dede",86.6,-1,"Serdar-\u0131 Ekrem Cad. No: 1"],["world-house-hotel","World House Hotel","otel","galip-dede",91.4,-1,"Galip Dede Cad. No: 85/A"],["an-bu-an","An Bu An","hediyelik","galip-dede",96.2,-1,"Serdar-\u0131 Ekrem Cad. No: 10a"],["public-vintage","Public Vintage","antika","galip-dede",101,-1,""],["petek-bufe","Petek B\xFCfe","bufe","meydan",338,1,"B\xFCy\xFCk Hendek Cad. No: 7A"],["lavazza","Lavazza","kafe","meydan",351,1,""],["kule-durum","Kule D\xFCr\xFCm","bufe","meydan",4,1,"Galip Dede Cad. No: 60"],["saltbae-burger","Saltbae Burger","restoran","meydan",24,1,"\u015Eahkap\u0131s\u0131 Sok."],["cafe-gundogdu","Cafe G\xFCndo\u011Fdu","kafe","meydan",117,1,""],["bendis-galata","Bendis Galata","taki","meydan",138,1,"Camekan Sok. No: 2/C"],["kule-balik","Kule Bal\u0131k","restoran","meydan",173,1,"Galata Kulesi Sok."],["ritim-galata","Ritim Galata","bar","meydan",186,1,"Galata Kulesi Sok. No: 3"],["baklava-by-galata","Baklava by Galata","tatli","meydan",199,1,"Galata Kulesi Sok. No: 4a"],["gocmen-artisan-bakery","G\xF6\xE7men Artisan Bakery","firin","meydan",231,1,"Galata Kulesi Sok. No: 2/A"],["sinek-store","Sinek Store","butik","meydan",244,1,"Kule \xC7\u0131kmaz\u0131"],["merida-coffee","M\xE9rida Coffee","kafe","meydan",274,1,""],["sensus-wine-boutique","Sensus Wine Boutique","sarap","meydan",288,1,"B\xFCy\xFCk Hendek Cad. No: 5"],["anemon-galata","Anemon Galata","otel","meydan",302,1,"B\xFCy\xFCk Hendek Cad. No: 5"]];var Ea=a=>{let t=a*Math.PI/180;return[Math.sin(t),-Math.cos(t)]},Nl=[{id:"galip-dede",name:"Galip Dede Caddesi",bearing:45,width:7,length:105,note:"\u015Eahkap\u0131s\u0131 Soka\u011F\u0131\u2019ndan ge\xE7ilen, T\xFCnel\u2019e \xE7\u0131kan, m\xFCzik aleti d\xFCkk\xE2nlar\u0131yla bilinen yoku\u015F"},{id:"yuksek-kaldirim",name:"Y\xFCksek Kald\u0131r\u0131m Caddesi",bearing:100,width:7,length:95,note:"Karak\xF6y\u2019e inen dik yoku\u015F ve L\xFCleci Hendek y\xF6n\xFC"},{id:"camekan",name:"Camekan Soka\u011F\u0131",bearing:158,width:6,length:90,note:"Kuleden g\xFCneye inen, kafe ve at\xF6lyelerle dolu dar sokak"},{id:"kule-sokak",name:"Galata Kulesi Soka\u011F\u0131",bearing:215,width:7,length:90,note:"Bankalar Caddesi\u2019ne inen sokak"},{id:"hendek",name:"B\xFCy\xFCk Hendek Caddesi",bearing:321,width:8,length:105,note:"\u015Ei\u015Fhane y\xF6n\xFCne giden cadde"}],Ul=a=>Nl.find(t=>t.id===a);function Fl(a,t,e){let[n,i]=Ea(a.bearing);return[n*t-i*e,i*t+n*e]}var ig=(()=>{let a=Ul("kule-sokak"),[t,e]=Fl(a,40,0);return{x:t,z:e,yaw:Math.atan2(t,e)}})(),Fd={kafe:"Kafe",restoran:"Restoran",bar:"Bar",bufe:"B\xFCfe",firin:"F\u0131r\u0131n ve pastane",tatli:"Tatl\u0131c\u0131",sarap:"\u015Earap evi",market:"Market",kozmetik:"Kozmetik ve bak\u0131m",otel:"Otel",butik:"Butik",dokuma:"Dokuma ve tekstil",deri:"Deri ma\u011Fazas\u0131",taki:"Tak\u0131 ve aksesuar",hediyelik:"Hediyelik e\u015Fya",galeri:"Sanat galerisi",cam:"Cam sanat\u0131 at\xF6lyesi",lamba:"Lamba ve ayd\u0131nlatma",muzik:"M\xFCzik aletleri",plak:"Plak\xE7\u0131",kitap:"Kitabevi",antika:"Vintage ve ikinci el",optik:"Optik",kuafor:"G\xFCzellik ve bak\u0131m",iletisim:"\u0130leti\u015Fim",elektrik:"Elektrik malzemesi",atolye:"At\xF6lye"},Bd={title:"Overture Maps \u2014 Places",url:"https://docs.overturemaps.org/guides/places/"},Dl={muzik:"Galip Dede Caddesi ve \xE7evresi, vitrinleri ud, ba\u011Flama ve gitarla dolu d\xFCkk\xE2nlar\u0131yla bilinir.",tatli:"Baklava, ince yufkalar\u0131n aras\u0131na f\u0131st\u0131k ya da ceviz konup \u015Ferbetlenerek yap\u0131l\u0131r."},zd=Ll.map(([a,t,e,n,i,r,s])=>({id:a,kind:e,name:t,sign:t,street:n,s:i,side:r,source:Bd,text:`${Fd[e]}.${s?` Adresi: ${s}.`:""}${Dl[e]?" "+Dl[e]:""} Ad\u0131 ve yeri haritadan al\u0131nd\u0131; vitrini temsil\xEEdir.`})),Bl=[{id:"kahve",kind:"kahve",name:"Ceneviz Cafe",sign:"Ceneviz Cafe",street:"meydan",s:74,side:1,text:"F\u0131r\xE7ac\u0131 Sokak No: 4\u2019te, kulenin dibinde. Oyunda masalar\u0131na oturup \xE7ay ya da kahve i\xE7ebilirsin. T\xFCrk kahvesi k\xFClt\xFCr\xFC 2013\u2019te UNESCO Somut Olmayan K\xFClt\xFCrel Miras listesine girdi. Cephesi ve masalar\u0131 temsil\xEEdir.",source:{title:"UNESCO \u2014 Turkish coffee culture and tradition",url:"https://ich.unesco.org/en/RL/turkish-coffee-culture-and-tradition-00645"}},{id:"simit",kind:"simit",name:"Simit arabas\u0131",sign:"S\u0130M\u0130T",street:"meydan",s:259,side:1,text:"Susaml\u0131 simit \u0130stanbul sokaklar\u0131n\u0131n en tan\u0131d\u0131k yiyece\u011Fidir; seyyar caml\u0131 arabalarda sat\u0131l\u0131r. Kule meydan\u0131nda da sabahtan ak\u015Fama simit\xE7i bulunur.",source:{title:"Wikipedia \u2014 Simit",url:"https://en.wikipedia.org/wiki/Simit"}},{id:"mevlevihane",kind:"mevlevihane",name:"Galata Mevlev\xEEhanesi kap\u0131s\u0131",sign:"GALATA MEVLEV\xCEHANES\u0130",street:"galip-dede",s:100.5,side:1,text:"\u0130stanbul\u2019un ilk Mevlev\xEEhanesi 1491\u2019de kuruldu; bug\xFCn m\xFCzedir ve sem\xE2 t\xF6renleriyle bilinir. Ger\xE7ekte kuleden yakla\u015F\u0131k 400 m uzaktad\u0131r; oyunda caddenin ucuna kondu.",source:{title:"Wikipedia \u2014 Galata Mevlevi House",url:"https://en.wikipedia.org/wiki/Galata_Mevlevi_House"}},...zd];var zl=[{db:-7,r:20.6,umbrella:!0,free:!1},{db:-2.5,r:19.6,umbrella:!1,free:!0},{db:2.5,r:19.6,umbrella:!1,free:!1},{db:7,r:20.6,umbrella:!0,free:!1},{db:-4.8,r:16.9,umbrella:!1,free:!1},{db:4.8,r:16.9,umbrella:!0,free:!0}],Ol=a=>{let t=Bl.find(n=>n.id==="kahve"),e=Ea(t.s+a.db);return[e[0]*a.r,e[1]*a.r]},rg=zl.filter(a=>a.free).map(Ol);var Od=()=>{},fg=new Promise(a=>{Od=a});var li=`${MIRAS_KOK}galata-kulesi/insan/`,Vd=a=>`
attribute vec4 aKem, aAgr; attribute float aPar; attribute vec4 aAnim; attribute vec3 aAnim2, aR0, aR1;   // aAnim2: kar\u0131\u015F\u0131lan \xF6nceki pozun sat\u0131r\u0131, faz\u0131 ve pay\u0131
uniform highp sampler2D uKem; varying vec3 vTon; varying float vPur;
vec3 iAc(float c) { return pow(vec3(floor(c / 65536.0), mod(floor(c / 256.0), 256.0), mod(c, 256.0)) / 255.0, vec3(2.2)); }
void iskelet(inout vec3 p, inout vec3 n) {
  vec4 A = vec4(0.0), B = vec4(0.0), C = vec4(0.0);
  for (int k = 0; k < 2; k++) {
    float pay = k == 0 ? 1.0 - aAnim2.z : aAnim2.z; if (pay < 0.004) continue; float sat = k == 0 ? aAnim.x : aAnim2.x, f = (k == 0 ? aAnim.z : aAnim2.y) * ${gt}.0, f0 = floor(f); int r0 = int(sat + mod(f0, ${gt}.0)), r1 = int(sat + mod(f0 + 1.0, ${gt}.0)); float u = f - f0;
    for (int i = 0; i < ${a===0?4:2}; i++) { float w = aAgr[i] * pay; if (w < 0.004) continue; int x = int(aKem[i] + 0.5) * 3;
    ${a===2?"A += w * texelFetch(uKem, ivec2(x, r0), 0); B += w * texelFetch(uKem, ivec2(x + 1, r0), 0); C += w * texelFetch(uKem, ivec2(x + 2, r0), 0);":"A += w * mix(texelFetch(uKem, ivec2(x, r0), 0), texelFetch(uKem, ivec2(x, r1), 0), u); B += w * mix(texelFetch(uKem, ivec2(x + 1, r0), 0), texelFetch(uKem, ivec2(x + 1, r1), 0), u); C += w * mix(texelFetch(uKem, ivec2(x + 2, r0), 0), texelFetch(uKem, ivec2(x + 2, r1), 0), u);"} } }
  float s = ${a===0?"1.0":"max(aAgr.x + aAgr.y, 0.01)"}; vec4 q = vec4(p * ${(32767*Sr).toFixed(6)}, 1.0); p = vec3(dot(A, q), dot(B, q), dot(C, q)) / s; n = vec3(dot(A.xyz, n), dot(B.xyz, n), dot(C.xyz, n));
  if ((aPar > 6.5 && aPar < 7.5 && mod(aAnim.w, 2.0) < 0.5) || (aPar > 7.5 && aAnim.w < 1.5)) p = vec3(0.0, -5.0, 0.0);
}`,Gd=`{ float k = aPar; vTon = k < 0.5 ? iAc(aR0.x) : k < 1.5 ? iAc(aR0.y) : k < 2.5 ? iAc(aR0.z) : k < 3.5 ? iAc(aR1.x) : k < 4.5 ? iAc(aR1.y) : k < 5.5 ? vec3(1.0) : k < 6.5 ? iAc(aR1.z) : k < 7.5 ? vec3(1.0) : mix(iAc(aR1.z), vec3(0.05), 0.45);
  vPur = k < 0.5 ? 0.62 : k < 1.5 ? 0.6 : k > 4.5 && k < 5.5 ? 0.12 : k > 6.5 && k < 7.5 ? 0.2 : k > 3.5 && k < 4.5 ? 0.55 : 0.92; }`;function Wd(a,t,e){let n=s=>o=>{if(o.uniforms.uKem={value:t},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
${Vd(a)}`),s){o.vertexShader=o.vertexShader.replace("#include <begin_vertex>","vec3 transformed = position, gN = vec3(0.0, 1.0, 0.0); iskelet(transformed, gN);");return}o.vertexShader=o.vertexShader.replace("#include <beginnormal_vertex>",`vec3 gP = position, objectNormal = normal; iskelet(gP, objectNormal);
${Gd}`).replace("#include <begin_vertex>","vec3 transformed = gP;"),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vTon; varying float vPur;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= vTon * 3.0;`).replace("#include <roughnessmap_fragment>","float roughnessFactor = vPur;")},i=new ar(a===0?{map:e,side:Fe}:{vertexColors:!0,side:Fe});i.onBeforeCompile=n(!1),i.customProgramCacheKey=()=>`insan${a}`;let r=new ir({depthPacking:il});return r.onBeforeCompile=n(!0),r.customProgramCacheKey=()=>`insang${a}`,{m:i,g:r}}function wa(a,t){let e=document.createElement("canvas");e.width=e.height=256;let n=e.getContext("2d",{willReadFrequently:!0});n.drawImage(a,0,0,256,256);let i=n.getImageData(0,0,256,256).data,r=new Float32Array(t.length/2*3);for(let s=0;s<t.length/2;s++){let o=(Math.min(255,Math.round((1-t[s*2+1]/65535)*255))*256+Math.min(255,Math.round(t[s*2]/65535*255)))*4;for(let l=0;l<3;l++)r[s*3+l]=Math.pow(i[o+l]/255,2.2)}return r}async function Xd(a,t,e){let[n,i]=await Promise.all([fetch(`${li}k${a}.bin`).then(h=>{if(!h.ok)throw new Error("insan");return h.arrayBuffer()}),new lr().loadAsync(`${li}k${a}.webp`)]),r=Er(n);i.colorSpace=Lt,i.anisotropy=4;let s=mn*3,o=Kt.length*gt,l=new Uint16Array(s*o*4);br(r.kemik,(h,d)=>{l[h]=ol.toHalfFloat(d)},r.tel);let c=new _e(l,s,o,Xn,nl);c.needsUpdate=!0;let u={};for(let h of Kt)qt(h)&&(u[h]=vr(r.kemik,h));return{duzey:r.duzey.map((h,d)=>{let p=new Nt,m=h.pos.length/4,g=new Float32Array(m);for(let w=0;w<m;w++)g[w]=h.nor[w*4+3];p.setAttribute("position",new qn(new Kn(h.pos,4),3,0,!0)),p.setAttribute("normal",new qn(new Kn(h.nor,4),3,0,!0)),p.setAttribute("aPar",new Y(g,1)),p.setAttribute("aKem",new Y(h.kemik,4)),p.setAttribute("aAgr",new Y(h.agirlik,4,!0)),p.setIndex(new Y(h.index,1)),d===0?p.setAttribute("uv",new Y(h.uv,2,!0)):p.setAttribute("color",new Y(wa(i.image,h.uv),3));let x=new oe(new Float32Array(t*4),4),y=new oe(new Float32Array(t*3),3),_=new oe(new Float32Array(t*3),3),v=new oe(new Float32Array(t*3),3);for(let w of[x,y,_,v])w.setUsage(ha);p.setAttribute("aAnim",x),p.setAttribute("aAnim2",y),p.setAttribute("aR0",_),p.setAttribute("aR1",v);let{m:b,g:S}=Wd(d,c,i),E=new De(p,b,t);return E.customDepthMaterial=S,E.instanceMatrix.setUsage(ha),E.frustumCulled=!1,E.count=0,E.castShadow=e&&d<2,E.receiveShadow=e,E.userData.noCollide=!0,{mesh:E,anim:x,anim2:y,r0:_,r1:v}}),adim:u,kem:c,map:i}}var Hl=a=>{for(let t of a.duzey)t.mesh.geometry.dispose(),t.mesh.material.dispose(),t.mesh.customDepthMaterial?.dispose(),t.mesh.dispose();a.kem.dispose(),a.map.dispose()};var _n=class{constructor(t,e,n){this.kisiler=t;this.shadows=e;this.yer=n;this.grup=new Le;this.gov=St.map(()=>null);this.bitti=!1;this.k=yn();this.fr=new fn;this.pm=new D;this.s=new et(new M,1.3);this.m=new D;this.ters=new D;this.q=new rt;this.v=new M;this.o=new M;this.c=new M;this.golge=new De(new sr(.34,14).rotateX(-Math.PI/2),new ke({color:"#000",transparent:!0,opacity:.2,depthWrite:!1}),t.length),this.golge.frustumCulled=!1,this.golge.count=0,this.golge.userData.noCollide=!0,this.grup.add(this.golge),St.forEach((i,r)=>{let s=t.filter(o=>o.tip===r).length;s&&Xd(r,s,e).then(o=>{if(this.bitti){Hl(o);return}this.gov[r]=o;for(let l of o.duzey)this.grup.add(l.mesh)}).catch(()=>{})})}birak(){this.bitti=!0,this.gov.forEach((t,e)=>{if(t){for(let n of t.duzey)n.mesh.removeFromParent();Hl(t)}this.gov[e]=null}),this.golge.geometry.dispose(),this.golge.material.dispose(),this.golge.dispose()}kare(t,e){let{shadows:n,k:i}=this,r=this.gov,s=this.c.setFromMatrixPosition(e.matrixWorld).applyMatrix4(this.ters.copy(this.grup.matrixWorld).invert()),o=n?11:7,l=n?38:24,c=0;this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse).multiply(this.grup.matrixWorld));for(let u of r)if(u)for(let f of u.duzey)f.mesh.count=0;for(let u of this.kisiler){let f=r[u.tip];if(!f)continue;xn(u,t,i);let{x:h,z:d}=i,{yaw:p}=i,m=h-s.x,g=d-s.z,x=Math.hypot(m,g),y=this.yer?this.yer(u,h,d,i.y):i.y;if(x<1.3&&Math.abs(s.y-y)<3&&(u.yol||u.rho)){let A=(1.3-x)*.9,C=Math.cos(p),P=-Math.sin(p),T=m*C+g*P>=0?1:-1;h+=C*A*T,d+=P*A*T}this.s.center.set(h,y+.9,d);let _=Math.hypot(x,s.y-y-1),v=this.fr.intersectsSphere(this.s);if(!v&&!(n&&_<16))continue;let b=v?_<o?0:_<l?1:2:1,S=f.duzey[b],E=S.mesh.count++,w=(A,C,P)=>{let T=f.adim[A];return((T?C/(T*u.olcek):P)%1+1)%1};this.q.setFromAxisAngle(ct.DEFAULT_UP,p),this.m.compose(this.v.set(h,y+.02,d),this.q,this.o.setScalar(u.olcek)),S.mesh.setMatrixAt(E,this.m),S.anim.setXYZW(E,Kt.indexOf(i.klip)*gt,0,w(i.klip,i.yol,i.faz),(u.telefon?1:0)+(u.canta?2:0)),S.anim2.setXYZ(E,Kt.indexOf(i.klip2)*gt,i.pay?w(i.klip2,i.yol2,i.faz2):0,i.pay),S.r0.setXYZ(E,u.renk[0],u.renk[1],u.renk[2]),S.r1.setXYZ(E,u.renk[3],u.renk[4],u.renk[5]),_<45&&this.golge.setMatrixAt(c++,this.m.makeScale(u.olcek,1,u.olcek).setPosition(h,y+.03,d))}this.golge.count=c,this.golge.instanceMatrix.needsUpdate=!0;for(let u of r)if(u){for(let f of u.duzey)if(f.mesh.count){f.mesh.instanceMatrix.needsUpdate=!0;for(let h of[f.anim,f.anim2,f.r0,f.r1])h.needsUpdate=!0}}}};var Gl=Math.pow(2,-24),Rr=Symbol("SKIP_GENERATION");function Yd(a){return a.index?a.index.count:a.attributes.position.count}function Zt(a){return Yd(a)/3}function Kd(a,t=ArrayBuffer){return a>65535?new Uint32Array(new t(4*a)):new Uint16Array(new t(2*a))}function Wl(a,t){if(!a.index){let e=a.attributes.position.count,n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=Kd(e,n);a.setIndex(new Y(i,1));for(let r=0;r<e;r++)i[r]=r}}function Aa(a,t){let e=Zt(a),n=t||a.drawRange,i=n.start/3,r=(n.start+n.count)/3,s=Math.max(0,i),o=Math.min(e,r)-s;return[{offset:Math.floor(s),count:Math.floor(o)}]}function Ta(a,t){if(!a.groups||!a.groups.length)return Aa(a,t);let e=[],n=new Set,i=t||a.drawRange,r=i.start/3,s=(i.start+i.count)/3;for(let l of a.groups){let c=l.start/3,u=(l.start+l.count)/3;n.add(Math.max(r,c)),n.add(Math.min(s,u))}let o=Array.from(n.values()).sort((l,c)=>l-c);for(let l=0;l<o.length-1;l++){let c=o[l],u=o[l+1];e.push({offset:Math.floor(c),count:Math.floor(u-c)})}return e}function Xl(a,t){let e=Zt(a),n=Ta(a,t).sort((s,o)=>s.offset-o.offset),i=n[n.length-1];i.count=Math.min(e-i.offset,i.count);let r=0;return n.forEach(({count:s})=>r+=s),e!==r}function Cr(a,t,e,n,i){let r=1/0,s=1/0,o=1/0,l=-1/0,c=-1/0,u=-1/0,f=1/0,h=1/0,d=1/0,p=-1/0,m=-1/0,g=-1/0;for(let x=t*6,y=(t+e)*6;x<y;x+=6){let _=a[x+0],v=a[x+1],b=_-v,S=_+v;b<r&&(r=b),S>l&&(l=S),_<f&&(f=_),_>p&&(p=_);let E=a[x+2],w=a[x+3],A=E-w,C=E+w;A<s&&(s=A),C>c&&(c=C),E<h&&(h=E),E>m&&(m=E);let P=a[x+4],T=a[x+5],R=P-T,I=P+T;R<o&&(o=R),I>u&&(u=I),P<d&&(d=P),P>g&&(g=P)}n[0]=r,n[1]=s,n[2]=o,n[3]=l,n[4]=c,n[5]=u,i[0]=f,i[1]=h,i[2]=d,i[3]=p,i[4]=m,i[5]=g}function Yl(a,t=null,e=null,n=null){let i=a.attributes.position,r=a.index?a.index.array:null,s=Zt(a),o=i.normalized,l;t===null?(l=new Float32Array(s*6*4),e=0,n=s):(l=t,e=e||0,n=n||s);let c=i.array,u=i.offset||0,f=3;i.isInterleavedBufferAttribute&&(f=i.data.stride);let h=["getX","getY","getZ"];for(let d=e;d<e+n;d++){let p=d*3,m=d*6,g=p+0,x=p+1,y=p+2;r&&(g=r[g],x=r[x],y=r[y]),o||(g=g*f+u,x=x*f+u,y=y*f+u);for(let _=0;_<3;_++){let v,b,S;o?(v=i[h[_]](g),b=i[h[_]](x),S=i[h[_]](y)):(v=c[g+_],b=c[x+_],S=c[y+_]);let E=v;b<E&&(E=b),S<E&&(E=S);let w=v;b>w&&(w=b),S>w&&(w=S);let A=(w-E)/2,C=_*2;l[m+C+0]=E+A,l[m+C+1]=A+(Math.abs(E)+A)*Gl}}return l}function q(a,t,e){return e.min.x=t[a],e.min.y=t[a+1],e.min.z=t[a+2],e.max.x=t[a+3],e.max.y=t[a+4],e.max.z=t[a+5],e}function Ra(a){let t=-1,e=-1/0;for(let n=0;n<3;n++){let i=a[n+3]-a[n];i>e&&(e=i,t=n)}return t}function Ca(a,t){t.set(a)}function Pa(a,t,e){let n,i;for(let r=0;r<3;r++){let s=r+3;n=a[r],i=t[r],e[r]=n<i?n:i,n=a[s],i=t[s],e[s]=n>i?n:i}}function ui(a,t,e){for(let n=0;n<3;n++){let i=t[a+2*n],r=t[a+2*n+1],s=i-r,o=i+r;s<e[n]&&(e[n]=s),o>e[n+3]&&(e[n+3]=o)}}function vn(a){let t=a[3]-a[0],e=a[4]-a[1],n=a[5]-a[2];return 2*(t*e+e*n+n*t)}var ce=32,Zd=(a,t)=>a.candidate-t.candidate,be=new Array(ce).fill().map(()=>({count:0,bounds:new Float32Array(6),rightCacheBounds:new Float32Array(6),leftCacheBounds:new Float32Array(6),candidate:0})),Pr=new Float32Array(6);function Zl(a,t,e,n,i,r){let s=-1,o=0;if(r===0)s=Ra(t),s!==-1&&(o=(t[s]+t[s+3])/2);else if(r===1)s=Ra(a),s!==-1&&(o=$d(e,n,i,s));else if(r===2){let l=vn(a),c=1.25*i,u=n*6,f=(n+i)*6;for(let h=0;h<3;h++){let d=t[h],g=(t[h+3]-d)/ce;if(i<ce/4){let x=[...be];x.length=i;let y=0;for(let v=u;v<f;v+=6,y++){let b=x[y];b.candidate=e[v+2*h],b.count=0;let{bounds:S,leftCacheBounds:E,rightCacheBounds:w}=b;for(let A=0;A<3;A++)w[A]=1/0,w[A+3]=-1/0,E[A]=1/0,E[A+3]=-1/0,S[A]=1/0,S[A+3]=-1/0;ui(v,e,S)}x.sort(Zd);let _=i;for(let v=0;v<_;v++){let b=x[v];for(;v+1<_&&x[v+1].candidate===b.candidate;)x.splice(v+1,1),_--}for(let v=u;v<f;v+=6){let b=e[v+2*h];for(let S=0;S<_;S++){let E=x[S];b>=E.candidate?ui(v,e,E.rightCacheBounds):(ui(v,e,E.leftCacheBounds),E.count++)}}for(let v=0;v<_;v++){let b=x[v],S=b.count,E=i-b.count,w=b.leftCacheBounds,A=b.rightCacheBounds,C=0;S!==0&&(C=vn(w)/l);let P=0;E!==0&&(P=vn(A)/l);let T=1+1.25*(C*S+P*E);T<c&&(s=h,c=T,o=b.candidate)}}else{for(let _=0;_<ce;_++){let v=be[_];v.count=0,v.candidate=d+g+_*g;let b=v.bounds;for(let S=0;S<3;S++)b[S]=1/0,b[S+3]=-1/0}for(let _=u;_<f;_+=6){let S=~~((e[_+2*h]-d)/g);S>=ce&&(S=ce-1);let E=be[S];E.count++,ui(_,e,E.bounds)}let x=be[ce-1];Ca(x.bounds,x.rightCacheBounds);for(let _=ce-2;_>=0;_--){let v=be[_],b=be[_+1];Pa(v.bounds,b.rightCacheBounds,v.rightCacheBounds)}let y=0;for(let _=0;_<ce-1;_++){let v=be[_],b=v.count,S=v.bounds,w=be[_+1].rightCacheBounds;b!==0&&(y===0?Ca(S,Pr):Pa(S,Pr,Pr)),y+=b;let A=0,C=0;y!==0&&(A=vn(Pr)/l);let P=i-y;P!==0&&(C=vn(w)/l);let T=1+1.25*(A*y+C*P);T<c&&(s=h,c=T,o=v.candidate)}}}}else console.warn(`MeshBVH: Invalid build strategy value ${r} used.`);return{axis:s,pos:o}}function $d(a,t,e,n){let i=0;for(let r=t,s=t+e;r<s;r++)i+=a[r*6+n*2];return i/e}var bn=class{constructor(){this.boundingData=new Float32Array(6)}};function $l(a,t,e,n,i,r){let s=n,o=n+i-1,l=r.pos,c=r.axis*2;for(;;){for(;s<=o&&e[s*6+c]<l;)s++;for(;s<=o&&e[o*6+c]>=l;)o--;if(s<o){for(let u=0;u<3;u++){let f=t[s*3+u];t[s*3+u]=t[o*3+u],t[o*3+u]=f}for(let u=0;u<6;u++){let f=e[s*6+u];e[s*6+u]=e[o*6+u],e[o*6+u]=f}s++,o--}else return s}}function Jl(a,t,e,n,i,r){let s=n,o=n+i-1,l=r.pos,c=r.axis*2;for(;;){for(;s<=o&&e[s*6+c]<l;)s++;for(;s<=o&&e[o*6+c]>=l;)o--;if(s<o){let u=a[s];a[s]=a[o],a[o]=u;for(let f=0;f<6;f++){let h=e[s*6+f];e[s*6+f]=e[o*6+f],e[o*6+f]=h}s++,o--}else return s}}function J(a,t){return t[a+15]===65535}function nt(a,t){return t[a+6]}function st(a,t){return t[a+14]}function ot(a){return a+8}function lt(a,t){return t[a+6]}function Ir(a,t){return t[a+7]}var jl,hi,kr,Ql,Jd=Math.pow(2,32);function Lr(a){return"count"in a?1:1+Lr(a.left)+Lr(a.right)}function tc(a,t,e){return jl=new Float32Array(e),hi=new Uint32Array(e),kr=new Uint16Array(e),Ql=new Uint8Array(e),Ia(a,t)}function Ia(a,t){let e=a/4,n=a/2,i="count"in t,r=t.boundingData;for(let s=0;s<6;s++)jl[e+s]=r[s];if(i)if(t.buffer){let s=t.buffer;Ql.set(new Uint8Array(s),a);for(let o=a,l=a+s.byteLength;o<l;o+=32){let c=o/2;J(c,kr)||(hi[o/4+6]+=e)}return a+s.byteLength}else{let s=t.offset,o=t.count;return hi[e+6]=s,kr[n+14]=o,kr[n+15]=65535,a+32}else{let s=t.left,o=t.right,l=t.splitAxis,c;if(c=Ia(a+32,s),c/4>Jd)throw new Error("MeshBVH: Cannot store child pointer greater than 32 bits.");return hi[e+6]=c/4,c=Ia(c,o),hi[e+7]=l,c}}function jd(a,t){let e=(a.index?a.index.count:a.attributes.position.count)/3,n=e>2**16,i=n?4:2,r=t?new SharedArrayBuffer(e*i):new ArrayBuffer(e*i),s=n?new Uint32Array(r):new Uint16Array(r);for(let o=0,l=s.length;o<l;o++)s[o]=o;return s}function Qd(a,t,e,n,i){let{maxDepth:r,verbose:s,maxLeafTris:o,strategy:l,onProgress:c,indirect:u}=i,f=a._indirectBuffer,h=a.geometry,d=h.index?h.index.array:null,p=u?Jl:$l,m=Zt(h),g=new Float32Array(6),x=!1,y=new bn;return Cr(t,e,n,y.boundingData,g),v(y,e,n,g),y;function _(b){c&&c(b/m)}function v(b,S,E,w=null,A=0){if(!x&&A>=r&&(x=!0,s&&(console.warn(`MeshBVH: Max depth of ${r} reached when generating BVH. Consider increasing maxDepth.`),console.warn(h))),E<=o||A>=r)return _(S+E),b.offset=S,b.count=E,b;let C=Zl(b.boundingData,w,t,S,E,l);if(C.axis===-1)return _(S+E),b.offset=S,b.count=E,b;let P=p(f,d,t,S,E,C);if(P===S||P===S+E)_(S+E),b.offset=S,b.count=E;else{b.splitAxis=C.axis;let T=new bn,R=S,I=P-S;b.left=T,Cr(t,R,I,T.boundingData,g),v(T,R,I,g,A+1);let L=new bn,N=P,z=E-I;b.right=L,Cr(t,N,z,L.boundingData,g),v(L,N,z,g,A+1)}return b}}function ec(a,t){let e=a.geometry;t.indirect&&(a._indirectBuffer=jd(e,t.useSharedArrayBuffer),Xl(e,t.range)&&!t.verbose&&console.warn('MeshBVH: Provided geometry contains groups or a range that do not fully span the vertex contents while using the "indirect" option. BVH may incorrectly report intersections on unrendered portions of the geometry.')),a._indirectBuffer||Wl(e,t);let n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=Yl(e),r=t.indirect?Aa(e,t.range):Ta(e,t.range);a._roots=r.map(s=>{let o=Qd(a,i,s.offset,s.count,t),l=Lr(o),c=new n(32*l);return tc(0,o,c),c})}var Et=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,e){let n=1/0,i=-1/0;for(let r=0,s=t.length;r<s;r++){let l=t[r][e];n=l<n?l:n,i=l>i?l:i}this.min=n,this.max=i}setFromPoints(t,e){let n=1/0,i=-1/0;for(let r=0,s=e.length;r<s;r++){let o=e[r],l=t.dot(o);n=l<n?l:n,i=l>i?l:i}this.min=n,this.max=i}isSeparated(t){return this.min>t.max||t.min>this.max}};Et.prototype.setFromBox=function(){let a=new M;return function(e,n){let i=n.min,r=n.max,s=1/0,o=-1/0;for(let l=0;l<=1;l++)for(let c=0;c<=1;c++)for(let u=0;u<=1;u++){a.x=i.x*l+r.x*(1-l),a.y=i.y*c+r.y*(1-c),a.z=i.z*u+r.z*(1-u);let f=e.dot(a);s=Math.min(f,s),o=Math.max(f,o)}this.min=s,this.max=o}}();var t0=function(){let a=new Et;return function(e,n){let i=e.points,r=e.satAxes,s=e.satBounds,o=n.points,l=n.satAxes,c=n.satBounds;for(let u=0;u<3;u++){let f=s[u],h=r[u];if(a.setFromPoints(h,o),f.isSeparated(a))return!1}for(let u=0;u<3;u++){let f=c[u],h=l[u];if(a.setFromPoints(h,i),f.isSeparated(a))return!1}}}();var tp=function(){let a=new M,t=new M,e=new M;return function(i,r,s){let o=i.start,l=a,c=r.start,u=t;e.subVectors(o,c),a.subVectors(i.end,i.start),t.subVectors(r.end,r.start);let f=e.dot(u),h=u.dot(l),d=u.dot(u),p=e.dot(l),g=l.dot(l)*d-h*h,x,y;g!==0?x=(f*h-p*d)/g:x=0,y=(f+x*h)/d,s.x=x,s.y=y}}(),di=function(){let a=new X,t=new M,e=new M;return function(i,r,s,o){tp(i,r,a);let l=a.x,c=a.y;if(l>=0&&l<=1&&c>=0&&c<=1){i.at(l,s),r.at(c,o);return}else if(l>=0&&l<=1){c<0?r.at(0,o):r.at(1,o),i.closestPointToPoint(o,!0,s);return}else if(c>=0&&c<=1){l<0?i.at(0,s):i.at(1,s),r.closestPointToPoint(s,!0,o);return}else{let u;l<0?u=i.start:u=i.end;let f;c<0?f=r.start:f=r.end;let h=t,d=e;if(i.closestPointToPoint(f,!0,t),r.closestPointToPoint(u,!0,e),h.distanceToSquared(f)<=d.distanceToSquared(u)){s.copy(h),o.copy(f);return}else{s.copy(u),o.copy(d);return}}}}(),nc=function(){let a=new M,t=new M,e=new Dt,n=new Mt;return function(r,s){let{radius:o,center:l}=r,{a:c,b:u,c:f}=s;if(n.start=c,n.end=u,n.closestPointToPoint(l,!0,a).distanceTo(l)<=o||(n.start=c,n.end=f,n.closestPointToPoint(l,!0,a).distanceTo(l)<=o)||(n.start=u,n.end=f,n.closestPointToPoint(l,!0,a).distanceTo(l)<=o))return!0;let m=s.getPlane(e);if(Math.abs(m.distanceToPoint(l))<=o){let x=m.projectPoint(l,t);if(s.containsPoint(x))return!0}return!1}}();var ep=1e-15;function ka(a){return Math.abs(a)<ep}var ut=class extends bt{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new M),this.satBounds=new Array(4).fill().map(()=>new Et),this.points=[this.a,this.b,this.c],this.sphere=new et,this.plane=new Dt,this.needsUpdate=!0}intersectsSphere(t){return nc(t,this)}update(){let t=this.a,e=this.b,n=this.c,i=this.points,r=this.satAxes,s=this.satBounds,o=r[0],l=s[0];this.getNormal(o),l.setFromPoints(o,i);let c=r[1],u=s[1];c.subVectors(t,e),u.setFromPoints(c,i);let f=r[2],h=s[2];f.subVectors(e,n),h.setFromPoints(f,i);let d=r[3],p=s[3];d.subVectors(n,t),p.setFromPoints(d,i),this.sphere.setFromPoints(this.points),this.plane.setFromNormalAndCoplanarPoint(o,t),this.needsUpdate=!1}};ut.prototype.closestPointToSegment=function(){let a=new M,t=new M,e=new Mt;return function(i,r=null,s=null){let{start:o,end:l}=i,c=this.points,u,f=1/0;for(let h=0;h<3;h++){let d=(h+1)%3;e.start.copy(c[h]),e.end.copy(c[d]),di(e,i,a,t),u=a.distanceToSquared(t),u<f&&(f=u,r&&r.copy(a),s&&s.copy(t))}return this.closestPointToPoint(o,a),u=o.distanceToSquared(a),u<f&&(f=u,r&&r.copy(a),s&&s.copy(o)),this.closestPointToPoint(l,a),u=l.distanceToSquared(a),u<f&&(f=u,r&&r.copy(a),s&&s.copy(l)),Math.sqrt(f)}}();ut.prototype.intersectsTriangle=function(){let a=new ut,t=new Array(3),e=new Array(3),n=new Et,i=new Et,r=new M,s=new M,o=new M,l=new M,c=new M,u=new Mt,f=new Mt,h=new Mt,d=new M;function p(m,g,x){let y=m.points,_=0,v=-1;for(let b=0;b<3;b++){let{start:S,end:E}=u;S.copy(y[b]),E.copy(y[(b+1)%3]),u.delta(s);let w=ka(g.distanceToPoint(S));if(ka(g.normal.dot(s))&&w){x.copy(u),_=2;break}let A=g.intersectLine(u,d);if(!A&&w&&d.copy(S),(A||w)&&!ka(d.distanceTo(E))){if(_<=1)(_===1?x.start:x.end).copy(d),w&&(v=_);else if(_>=2){(v===1?x.start:x.end).copy(d),_=2;break}if(_++,_===2&&v===-1)break}}return _}return function(g,x=null,y=!1){this.needsUpdate&&this.update(),g.isExtendedTriangle?g.needsUpdate&&g.update():(a.copy(g),a.update(),g=a);let _=this.plane,v=g.plane;if(Math.abs(_.normal.dot(v.normal))>1-1e-10){let b=this.satBounds,S=this.satAxes;e[0]=g.a,e[1]=g.b,e[2]=g.c;for(let A=0;A<4;A++){let C=b[A],P=S[A];if(n.setFromPoints(P,e),C.isSeparated(n))return!1}let E=g.satBounds,w=g.satAxes;t[0]=this.a,t[1]=this.b,t[2]=this.c;for(let A=0;A<4;A++){let C=E[A],P=w[A];if(n.setFromPoints(P,t),C.isSeparated(n))return!1}for(let A=0;A<4;A++){let C=S[A];for(let P=0;P<4;P++){let T=w[P];if(r.crossVectors(C,T),n.setFromPoints(r,t),i.setFromPoints(r,e),n.isSeparated(i))return!1}}return x&&(y||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),x.start.set(0,0,0),x.end.set(0,0,0)),!0}else{let b=p(this,v,f);if(b===1&&g.containsPoint(f.end))return x&&(x.start.copy(f.end),x.end.copy(f.end)),!0;if(b!==2)return!1;let S=p(g,_,h);if(S===1&&this.containsPoint(h.end))return x&&(x.start.copy(h.end),x.end.copy(h.end)),!0;if(S!==2)return!1;if(f.delta(o),h.delta(l),o.dot(l)<0){let R=h.start;h.start=h.end,h.end=R}let E=f.start.dot(o),w=f.end.dot(o),A=h.start.dot(o),C=h.end.dot(o),P=w<A,T=E<C;return E!==C&&A!==w&&P===T?!1:(x&&(c.subVectors(f.start,h.start),c.dot(o)>0?x.start.copy(f.start):x.start.copy(h.start),c.subVectors(f.end,h.end),c.dot(o)<0?x.end.copy(f.end):x.end.copy(h.end)),!0)}}}();ut.prototype.distanceToPoint=function(){let a=new M;return function(e){return this.closestPointToPoint(e,a),e.distanceTo(a)}}();ut.prototype.distanceToTriangle=function(){let a=new M,t=new M,e=["a","b","c"],n=new Mt,i=new Mt;return function(s,o=null,l=null){let c=o||l?n:null;if(this.intersectsTriangle(s,c))return(o||l)&&(o&&c.getCenter(o),l&&c.getCenter(l)),0;let u=1/0;for(let f=0;f<3;f++){let h,d=e[f],p=s[d];this.closestPointToPoint(p,a),h=p.distanceToSquared(a),h<u&&(u=h,o&&o.copy(a),l&&l.copy(p));let m=this[d];s.closestPointToPoint(m,a),h=m.distanceToSquared(a),h<u&&(u=h,o&&o.copy(m),l&&l.copy(a))}for(let f=0;f<3;f++){let h=e[f],d=e[(f+1)%3];n.set(this[h],this[d]);for(let p=0;p<3;p++){let m=e[p],g=e[(p+1)%3];i.set(s[m],s[g]),di(n,i,a,t);let x=a.distanceToSquared(t);x<u&&(u=x,o&&o.copy(a),l&&l.copy(t))}}return Math.sqrt(u)}}();var j=class{constructor(t,e,n){this.isOrientedBox=!0,this.min=new M,this.max=new M,this.matrix=new D,this.invMatrix=new D,this.points=new Array(8).fill().map(()=>new M),this.satAxes=new Array(3).fill().map(()=>new M),this.satBounds=new Array(3).fill().map(()=>new Et),this.alignedSatBounds=new Array(3).fill().map(()=>new Et),this.needsUpdate=!1,t&&this.min.copy(t),e&&this.max.copy(e),n&&this.matrix.copy(n)}set(t,e,n){this.min.copy(t),this.max.copy(e),this.matrix.copy(n),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};j.prototype.update=function(){return function(){let t=this.matrix,e=this.min,n=this.max,i=this.points;for(let c=0;c<=1;c++)for(let u=0;u<=1;u++)for(let f=0;f<=1;f++){let h=1*c|2*u|4*f,d=i[h];d.x=c?n.x:e.x,d.y=u?n.y:e.y,d.z=f?n.z:e.z,d.applyMatrix4(t)}let r=this.satBounds,s=this.satAxes,o=i[0];for(let c=0;c<3;c++){let u=s[c],f=r[c],h=1<<c,d=i[h];u.subVectors(o,d),f.setFromPoints(u,i)}let l=this.alignedSatBounds;l[0].setFromPointsField(i,"x"),l[1].setFromPointsField(i,"y"),l[2].setFromPointsField(i,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}}();j.prototype.intersectsBox=function(){let a=new Et;return function(e){this.needsUpdate&&this.update();let n=e.min,i=e.max,r=this.satBounds,s=this.satAxes,o=this.alignedSatBounds;if(a.min=n.x,a.max=i.x,o[0].isSeparated(a)||(a.min=n.y,a.max=i.y,o[1].isSeparated(a))||(a.min=n.z,a.max=i.z,o[2].isSeparated(a)))return!1;for(let l=0;l<3;l++){let c=s[l],u=r[l];if(a.setFromBox(c,e),u.isSeparated(a))return!1}return!0}}();j.prototype.intersectsTriangle=function(){let a=new ut,t=new Array(3),e=new Et,n=new Et,i=new M;return function(s){this.needsUpdate&&this.update(),s.isExtendedTriangle?s.needsUpdate&&s.update():(a.copy(s),a.update(),s=a);let o=this.satBounds,l=this.satAxes;t[0]=s.a,t[1]=s.b,t[2]=s.c;for(let h=0;h<3;h++){let d=o[h],p=l[h];if(e.setFromPoints(p,t),d.isSeparated(e))return!1}let c=s.satBounds,u=s.satAxes,f=this.points;for(let h=0;h<3;h++){let d=c[h],p=u[h];if(e.setFromPoints(p,f),d.isSeparated(e))return!1}for(let h=0;h<3;h++){let d=l[h];for(let p=0;p<4;p++){let m=u[p];if(i.crossVectors(d,m),e.setFromPoints(i,t),n.setFromPoints(i,f),e.isSeparated(n))return!1}}return!0}}();j.prototype.closestPointToPoint=function(){return function(t,e){return this.needsUpdate&&this.update(),e.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),e}}();j.prototype.distanceToPoint=function(){let a=new M;return function(e){return this.closestPointToPoint(e,a),e.distanceTo(a)}}();j.prototype.distanceToBox=function(){let a=["x","y","z"],t=new Array(12).fill().map(()=>new Mt),e=new Array(12).fill().map(()=>new Mt),n=new M,i=new M;return function(s,o=0,l=null,c=null){if(this.needsUpdate&&this.update(),this.intersectsBox(s))return(l||c)&&(s.getCenter(i),this.closestPointToPoint(i,n),s.closestPointToPoint(n,i),l&&l.copy(n),c&&c.copy(i)),0;let u=o*o,f=s.min,h=s.max,d=this.points,p=1/0;for(let g=0;g<8;g++){let x=d[g];i.copy(x).clamp(f,h);let y=x.distanceToSquared(i);if(y<p&&(p=y,l&&l.copy(x),c&&c.copy(i),y<u))return Math.sqrt(y)}let m=0;for(let g=0;g<3;g++)for(let x=0;x<=1;x++)for(let y=0;y<=1;y++){let _=(g+1)%3,v=(g+2)%3,b=x<<_|y<<v,S=1<<g|x<<_|y<<v,E=d[b],w=d[S];t[m].set(E,w);let C=a[g],P=a[_],T=a[v],R=e[m],I=R.start,L=R.end;I[C]=f[C],I[P]=x?f[P]:h[P],I[T]=y?f[T]:h[P],L[C]=h[C],L[P]=x?f[P]:h[P],L[T]=y?f[T]:h[P],m++}for(let g=0;g<=1;g++)for(let x=0;x<=1;x++)for(let y=0;y<=1;y++){i.x=g?h.x:f.x,i.y=x?h.y:f.y,i.z=y?h.z:f.z,this.closestPointToPoint(i,n);let _=i.distanceToSquared(n);if(_<p&&(p=_,l&&l.copy(n),c&&c.copy(i),_<u))return Math.sqrt(_)}for(let g=0;g<12;g++){let x=t[g];for(let y=0;y<12;y++){let _=e[y];di(x,_,n,i);let v=n.distanceToSquared(i);if(v<p&&(p=v,l&&l.copy(n),c&&c.copy(i),v<u))return Math.sqrt(v)}}return Math.sqrt(p)}}();var Me=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var La=class extends Me{constructor(){super(()=>new ut)}},_t=new La;var Da=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],e=null;this.setBuffer=n=>{e&&t.push(e),e=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{e=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},O=new Da;var Se,Sn,Mn=[],Nr=new Me(()=>new V);function ic(a,t,e,n,i,r){Se=Nr.getPrimitive(),Sn=Nr.getPrimitive(),Mn.push(Se,Sn),O.setBuffer(a._roots[t]);let s=Na(0,a.geometry,e,n,i,r);O.clearBuffer(),Nr.releasePrimitive(Se),Nr.releasePrimitive(Sn),Mn.pop(),Mn.pop();let o=Mn.length;return o>0&&(Sn=Mn[o-1],Se=Mn[o-2]),s}function Na(a,t,e,n,i=null,r=0,s=0){let{float32Array:o,uint16Array:l,uint32Array:c}=O,u=a*2;if(J(u,l)){let h=nt(a,c),d=st(u,l);return q(a,o,Se),n(h,d,!1,s,r+a,Se)}else{let C=function(T){let{uint16Array:R,uint32Array:I}=O,L=T*2;for(;!J(L,R);)T=ot(T),L=T*2;return nt(T,I)},P=function(T){let{uint16Array:R,uint32Array:I}=O,L=T*2;for(;!J(L,R);)T=lt(T,I),L=T*2;return nt(T,I)+st(L,R)},h=ot(a),d=lt(a,c),p=h,m=d,g,x,y,_;if(i&&(y=Se,_=Sn,q(p,o,y),q(m,o,_),g=i(y),x=i(_),x<g)){p=d,m=h;let T=g;g=x,x=T,y=_}y||(y=Se,q(p,o,y));let v=J(p*2,l),b=e(y,v,g,s+1,r+p),S;if(b===2){let T=C(p),I=P(p)-T;S=n(T,I,!0,s+1,r+p,y)}else S=b&&Na(p,t,e,n,i,r,s+1);if(S)return!0;_=Sn,q(m,o,_);let E=J(m*2,l),w=e(_,E,x,s+1,r+m),A;if(w===2){let T=C(m),I=P(m)-T;A=n(T,I,!0,s+1,r+m,_)}else A=w&&Na(m,t,e,n,i,r,s+1);return!!A}}var pi=new M,Fa=new M;function rc(a,t,e={},n=0,i=1/0){let r=n*n,s=i*i,o=1/0,l=null;if(a.shapecast({boundsTraverseOrder:u=>(pi.copy(t).clamp(u.min,u.max),pi.distanceToSquared(t)),intersectsBounds:(u,f,h)=>h<o&&h<s,intersectsTriangle:(u,f)=>{u.closestPointToPoint(t,pi);let h=t.distanceToSquared(pi);return h<o&&(Fa.copy(pi),o=h,l=f),h<r}}),o===1/0)return null;let c=Math.sqrt(o);return e.point?e.point.copy(Fa):e.point=Fa.clone(),e.distance=c,e.faceIndex=l,e}var En=new M,wn=new M,An=new M,Ur=new X,Fr=new X,Br=new X,sc=new M,ac=new M,oc=new M,zr=new M;function ip(a,t,e,n,i,r,s,o){let l;if(r===$n?l=a.intersectTriangle(n,e,t,!0,i):l=a.intersectTriangle(t,e,n,r!==Fe,i),l===null)return null;let c=a.origin.distanceTo(i);return c<s||c>o?null:{distance:c,point:i.clone()}}function rp(a,t,e,n,i,r,s,o,l,c,u){En.fromBufferAttribute(t,r),wn.fromBufferAttribute(t,s),An.fromBufferAttribute(t,o);let f=ip(a,En,wn,An,zr,l,c,u);if(f){n&&(Ur.fromBufferAttribute(n,r),Fr.fromBufferAttribute(n,s),Br.fromBufferAttribute(n,o),f.uv=bt.getInterpolation(zr,En,wn,An,Ur,Fr,Br,new X)),i&&(Ur.fromBufferAttribute(i,r),Fr.fromBufferAttribute(i,s),Br.fromBufferAttribute(i,o),f.uv1=bt.getInterpolation(zr,En,wn,An,Ur,Fr,Br,new X)),e&&(sc.fromBufferAttribute(e,r),ac.fromBufferAttribute(e,s),oc.fromBufferAttribute(e,o),f.normal=bt.getInterpolation(zr,En,wn,An,sc,ac,oc,new M),f.normal.dot(a.direction)>0&&f.normal.multiplyScalar(-1));let h={a:r,b:s,c:o,normal:new M,materialIndex:0};bt.getNormal(En,wn,An,h.normal),f.face=h,f.faceIndex=r}return f}function Tn(a,t,e,n,i,r,s){let o=n*3,l=o+0,c=o+1,u=o+2,f=a.index;a.index&&(l=f.getX(l),c=f.getX(c),u=f.getX(u));let{position:h,normal:d,uv:p,uv1:m}=a.attributes,g=rp(e,h,d,p,m,l,c,u,t,r,s);return g?(g.faceIndex=n,i&&i.push(g),g):null}function Z(a,t,e,n){let i=a.a,r=a.b,s=a.c,o=t,l=t+1,c=t+2;e&&(o=e.getX(o),l=e.getX(l),c=e.getX(c)),i.x=n.getX(o),i.y=n.getY(o),i.z=n.getZ(o),r.x=n.getX(l),r.y=n.getY(l),r.z=n.getZ(l),s.x=n.getX(c),s.y=n.getY(c),s.z=n.getZ(c)}function lc(a,t,e,n,i,r,s,o){let{geometry:l,_indirectBuffer:c}=a;for(let u=n,f=n+i;u<f;u++)Tn(l,t,e,u,r,s,o)}function cc(a,t,e,n,i,r,s){let{geometry:o,_indirectBuffer:l}=a,c=1/0,u=null;for(let f=n,h=n+i;f<h;f++){let d;d=Tn(o,t,e,f,null,r,s),d&&d.distance<c&&(u=d,c=d.distance)}return u}function uc(a,t,e,n,i,r,s){let{geometry:o}=e,{index:l}=o,c=o.attributes.position;for(let u=a,f=t+a;u<f;u++){let h;if(h=u,Z(s,h*3,l,c),s.needsUpdate=!0,n(s,h,i,r))return!0}return!1}function hc(a,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=a.geometry,n=e.index?e.index.array:null,i=e.attributes.position,r,s,o,l,c=0,u=a._roots;for(let h=0,d=u.length;h<d;h++)r=u[h],s=new Uint32Array(r),o=new Uint16Array(r),l=new Float32Array(r),f(0,c),c+=r.byteLength;function f(h,d,p=!1){let m=h*2;if(o[m+15]===65535){let x=s[h+6],y=o[m+14],_=1/0,v=1/0,b=1/0,S=-1/0,E=-1/0,w=-1/0;for(let A=3*x,C=3*(x+y);A<C;A++){let P=n[A],T=i.getX(P),R=i.getY(P),I=i.getZ(P);T<_&&(_=T),T>S&&(S=T),R<v&&(v=R),R>E&&(E=R),I<b&&(b=I),I>w&&(w=I)}return l[h+0]!==_||l[h+1]!==v||l[h+2]!==b||l[h+3]!==S||l[h+4]!==E||l[h+5]!==w?(l[h+0]=_,l[h+1]=v,l[h+2]=b,l[h+3]=S,l[h+4]=E,l[h+5]=w,!0):!1}else{let x=h+8,y=s[h+6],_=x+d,v=y+d,b=p,S=!1,E=!1;t?b||(S=t.has(_),E=t.has(v),b=!S&&!E):(S=!0,E=!0);let w=b||S,A=b||E,C=!1;w&&(C=f(x,d,b));let P=!1;A&&(P=f(y,d,b));let T=C||P;if(T)for(let R=0;R<3;R++){let I=x+R,L=y+R,N=l[I],z=l[I+3],Q=l[L],K=l[L+3];l[h+R]=N<Q?N:Q,l[h+R+3]=z>K?z:K}return T}}}function Ft(a,t,e,n,i){let r,s,o,l,c,u,f=1/e.direction.x,h=1/e.direction.y,d=1/e.direction.z,p=e.origin.x,m=e.origin.y,g=e.origin.z,x=t[a],y=t[a+3],_=t[a+1],v=t[a+3+1],b=t[a+2],S=t[a+3+2];return f>=0?(r=(x-p)*f,s=(y-p)*f):(r=(y-p)*f,s=(x-p)*f),h>=0?(o=(_-m)*h,l=(v-m)*h):(o=(v-m)*h,l=(_-m)*h),r>l||o>s||((o>r||isNaN(r))&&(r=o),(l<s||isNaN(s))&&(s=l),d>=0?(c=(b-g)*d,u=(S-g)*d):(c=(S-g)*d,u=(b-g)*d),r>u||c>s)?!1:((c>r||r!==r)&&(r=c),(u<s||s!==s)&&(s=u),r<=i&&s>=n)}function fc(a,t,e,n,i,r,s,o){let{geometry:l,_indirectBuffer:c}=a;for(let u=n,f=n+i;u<f;u++){let h=c?c[u]:u;Tn(l,t,e,h,r,s,o)}}function dc(a,t,e,n,i,r,s){let{geometry:o,_indirectBuffer:l}=a,c=1/0,u=null;for(let f=n,h=n+i;f<h;f++){let d;d=Tn(o,t,e,l?l[f]:f,null,r,s),d&&d.distance<c&&(u=d,c=d.distance)}return u}function pc(a,t,e,n,i,r,s){let{geometry:o}=e,{index:l}=o,c=o.attributes.position;for(let u=a,f=t+a;u<f;u++){let h;if(h=e.resolveTriangleIndex(u),Z(s,h*3,l,c),s.needsUpdate=!0,n(s,h,i,r))return!0}return!1}function mc(a,t,e,n,i,r,s){O.setBuffer(a._roots[t]),Ba(0,a,e,n,i,r,s),O.clearBuffer()}function Ba(a,t,e,n,i,r,s){let{float32Array:o,uint16Array:l,uint32Array:c}=O,u=a*2;if(J(u,l)){let h=nt(a,c),d=st(u,l);lc(t,e,n,h,d,i,r,s)}else{let h=ot(a);Ft(h,o,n,r,s)&&Ba(h,t,e,n,i,r,s);let d=lt(a,c);Ft(d,o,n,r,s)&&Ba(d,t,e,n,i,r,s)}}var sp=["x","y","z"];function gc(a,t,e,n,i,r){O.setBuffer(a._roots[t]);let s=za(0,a,e,n,i,r);return O.clearBuffer(),s}function za(a,t,e,n,i,r){let{float32Array:s,uint16Array:o,uint32Array:l}=O,c=a*2;if(J(c,o)){let f=nt(a,l),h=st(c,o);return cc(t,e,n,f,h,i,r)}else{let f=Ir(a,l),h=sp[f],p=n.direction[h]>=0,m,g;p?(m=ot(a),g=lt(a,l)):(m=lt(a,l),g=ot(a));let y=Ft(m,s,n,i,r)?za(m,t,e,n,i,r):null;if(y){let b=y.point[h];if(p?b<=s[g+f]:b>=s[g+f+3])return y}let v=Ft(g,s,n,i,r)?za(g,t,e,n,i,r):null;return y&&v?y.distance<=v.distance?y:v:y||v||null}}var Or=new V,Rn=new ut,Cn=new ut,mi=new D,yc=new j,Hr=new j;function xc(a,t,e,n){O.setBuffer(a._roots[t]);let i=Oa(0,a,e,n);return O.clearBuffer(),i}function Oa(a,t,e,n,i=null){let{float32Array:r,uint16Array:s,uint32Array:o}=O,l=a*2;if(i===null&&(e.boundingBox||e.computeBoundingBox(),yc.set(e.boundingBox.min,e.boundingBox.max,n),i=yc),J(l,s)){let u=t.geometry,f=u.index,h=u.attributes.position,d=e.index,p=e.attributes.position,m=nt(a,o),g=st(l,s);if(mi.copy(n).invert(),e.boundsTree)return q(a,r,Hr),Hr.matrix.copy(mi),Hr.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:y=>Hr.intersectsBox(y),intersectsTriangle:y=>{y.a.applyMatrix4(n),y.b.applyMatrix4(n),y.c.applyMatrix4(n),y.needsUpdate=!0;for(let _=m*3,v=(g+m)*3;_<v;_+=3)if(Z(Cn,_,f,h),Cn.needsUpdate=!0,y.intersectsTriangle(Cn))return!0;return!1}});for(let x=m*3,y=(g+m)*3;x<y;x+=3){Z(Rn,x,f,h),Rn.a.applyMatrix4(mi),Rn.b.applyMatrix4(mi),Rn.c.applyMatrix4(mi),Rn.needsUpdate=!0;for(let _=0,v=d.count;_<v;_+=3)if(Z(Cn,_,d,p),Cn.needsUpdate=!0,Rn.intersectsTriangle(Cn))return!0}}else{let u=a+8,f=o[a+6];return q(u,r,Or),!!(i.intersectsBox(Or)&&Oa(u,t,e,n,i)||(q(f,r,Or),i.intersectsBox(Or)&&Oa(f,t,e,n,i)))}}var Vr=new D,Ha=new j,gi=new j,ap=new M,op=new M,lp=new M,cp=new M;function _c(a,t,e,n={},i={},r=0,s=1/0){t.boundingBox||t.computeBoundingBox(),Ha.set(t.boundingBox.min,t.boundingBox.max,e),Ha.needsUpdate=!0;let o=a.geometry,l=o.attributes.position,c=o.index,u=t.attributes.position,f=t.index,h=_t.getPrimitive(),d=_t.getPrimitive(),p=ap,m=op,g=null,x=null;i&&(g=lp,x=cp);let y=1/0,_=null,v=null;return Vr.copy(e).invert(),gi.matrix.copy(Vr),a.shapecast({boundsTraverseOrder:b=>Ha.distanceToBox(b),intersectsBounds:(b,S,E)=>E<y&&E<s?(S&&(gi.min.copy(b.min),gi.max.copy(b.max),gi.needsUpdate=!0),!0):!1,intersectsRange:(b,S)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:w=>gi.distanceToBox(w),intersectsBounds:(w,A,C)=>C<y&&C<s,intersectsRange:(w,A)=>{for(let C=w,P=w+A;C<P;C++){Z(d,3*C,f,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let T=b,R=b+S;T<R;T++){Z(h,3*T,c,l),h.needsUpdate=!0;let I=h.distanceToTriangle(d,p,g);if(I<y&&(m.copy(p),x&&x.copy(g),y=I,_=T,v=C),I<r)return!0}}}});{let E=Zt(t);for(let w=0,A=E;w<A;w++){Z(d,3*w,f,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let C=b,P=b+S;C<P;C++){Z(h,3*C,c,l),h.needsUpdate=!0;let T=h.distanceToTriangle(d,p,g);if(T<y&&(m.copy(p),x&&x.copy(g),y=T,_=C,v=w),T<r)return!0}}}}}),_t.releasePrimitive(h),_t.releasePrimitive(d),y===1/0?null:(n.point?n.point.copy(m):n.point=m.clone(),n.distance=y,n.faceIndex=_,i&&(i.point?i.point.copy(x):i.point=x.clone(),i.point.applyMatrix4(Vr),m.applyMatrix4(Vr),i.distance=m.sub(i.point).length(),i.faceIndex=v),n)}function vc(a,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=a.geometry,n=e.index?e.index.array:null,i=e.attributes.position,r,s,o,l,c=0,u=a._roots;for(let h=0,d=u.length;h<d;h++)r=u[h],s=new Uint32Array(r),o=new Uint16Array(r),l=new Float32Array(r),f(0,c),c+=r.byteLength;function f(h,d,p=!1){let m=h*2;if(o[m+15]===65535){let x=s[h+6],y=o[m+14],_=1/0,v=1/0,b=1/0,S=-1/0,E=-1/0,w=-1/0;for(let A=x,C=x+y;A<C;A++){let P=3*a.resolveTriangleIndex(A);for(let T=0;T<3;T++){let R=P+T;R=n?n[R]:R;let I=i.getX(R),L=i.getY(R),N=i.getZ(R);I<_&&(_=I),I>S&&(S=I),L<v&&(v=L),L>E&&(E=L),N<b&&(b=N),N>w&&(w=N)}}return l[h+0]!==_||l[h+1]!==v||l[h+2]!==b||l[h+3]!==S||l[h+4]!==E||l[h+5]!==w?(l[h+0]=_,l[h+1]=v,l[h+2]=b,l[h+3]=S,l[h+4]=E,l[h+5]=w,!0):!1}else{let x=h+8,y=s[h+6],_=x+d,v=y+d,b=p,S=!1,E=!1;t?b||(S=t.has(_),E=t.has(v),b=!S&&!E):(S=!0,E=!0);let w=b||S,A=b||E,C=!1;w&&(C=f(x,d,b));let P=!1;A&&(P=f(y,d,b));let T=C||P;if(T)for(let R=0;R<3;R++){let I=x+R,L=y+R,N=l[I],z=l[I+3],Q=l[L],K=l[L+3];l[h+R]=N<Q?N:Q,l[h+R+3]=z>K?z:K}return T}}}function bc(a,t,e,n,i,r,s){O.setBuffer(a._roots[t]),Va(0,a,e,n,i,r,s),O.clearBuffer()}function Va(a,t,e,n,i,r,s){let{float32Array:o,uint16Array:l,uint32Array:c}=O,u=a*2;if(J(u,l)){let h=nt(a,c),d=st(u,l);fc(t,e,n,h,d,i,r,s)}else{let h=ot(a);Ft(h,o,n,r,s)&&Va(h,t,e,n,i,r,s);let d=lt(a,c);Ft(d,o,n,r,s)&&Va(d,t,e,n,i,r,s)}}var up=["x","y","z"];function Mc(a,t,e,n,i,r){O.setBuffer(a._roots[t]);let s=Ga(0,a,e,n,i,r);return O.clearBuffer(),s}function Ga(a,t,e,n,i,r){let{float32Array:s,uint16Array:o,uint32Array:l}=O,c=a*2;if(J(c,o)){let f=nt(a,l),h=st(c,o);return dc(t,e,n,f,h,i,r)}else{let f=Ir(a,l),h=up[f],p=n.direction[h]>=0,m,g;p?(m=ot(a),g=lt(a,l)):(m=lt(a,l),g=ot(a));let y=Ft(m,s,n,i,r)?Ga(m,t,e,n,i,r):null;if(y){let b=y.point[h];if(p?b<=s[g+f]:b>=s[g+f+3])return y}let v=Ft(g,s,n,i,r)?Ga(g,t,e,n,i,r):null;return y&&v?y.distance<=v.distance?y:v:y||v||null}}var Gr=new V,Pn=new ut,In=new ut,yi=new D,Sc=new j,Wr=new j;function Ec(a,t,e,n){O.setBuffer(a._roots[t]);let i=Wa(0,a,e,n);return O.clearBuffer(),i}function Wa(a,t,e,n,i=null){let{float32Array:r,uint16Array:s,uint32Array:o}=O,l=a*2;if(i===null&&(e.boundingBox||e.computeBoundingBox(),Sc.set(e.boundingBox.min,e.boundingBox.max,n),i=Sc),J(l,s)){let u=t.geometry,f=u.index,h=u.attributes.position,d=e.index,p=e.attributes.position,m=nt(a,o),g=st(l,s);if(yi.copy(n).invert(),e.boundsTree)return q(a,r,Wr),Wr.matrix.copy(yi),Wr.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:y=>Wr.intersectsBox(y),intersectsTriangle:y=>{y.a.applyMatrix4(n),y.b.applyMatrix4(n),y.c.applyMatrix4(n),y.needsUpdate=!0;for(let _=m,v=g+m;_<v;_++)if(Z(In,3*t.resolveTriangleIndex(_),f,h),In.needsUpdate=!0,y.intersectsTriangle(In))return!0;return!1}});for(let x=m,y=g+m;x<y;x++){let _=t.resolveTriangleIndex(x);Z(Pn,3*_,f,h),Pn.a.applyMatrix4(yi),Pn.b.applyMatrix4(yi),Pn.c.applyMatrix4(yi),Pn.needsUpdate=!0;for(let v=0,b=d.count;v<b;v+=3)if(Z(In,v,d,p),In.needsUpdate=!0,Pn.intersectsTriangle(In))return!0}}else{let u=a+8,f=o[a+6];return q(u,r,Gr),!!(i.intersectsBox(Gr)&&Wa(u,t,e,n,i)||(q(f,r,Gr),i.intersectsBox(Gr)&&Wa(f,t,e,n,i)))}}var Xr=new D,Xa=new j,xi=new j,hp=new M,fp=new M,dp=new M,pp=new M;function wc(a,t,e,n={},i={},r=0,s=1/0){t.boundingBox||t.computeBoundingBox(),Xa.set(t.boundingBox.min,t.boundingBox.max,e),Xa.needsUpdate=!0;let o=a.geometry,l=o.attributes.position,c=o.index,u=t.attributes.position,f=t.index,h=_t.getPrimitive(),d=_t.getPrimitive(),p=hp,m=fp,g=null,x=null;i&&(g=dp,x=pp);let y=1/0,_=null,v=null;return Xr.copy(e).invert(),xi.matrix.copy(Xr),a.shapecast({boundsTraverseOrder:b=>Xa.distanceToBox(b),intersectsBounds:(b,S,E)=>E<y&&E<s?(S&&(xi.min.copy(b.min),xi.max.copy(b.max),xi.needsUpdate=!0),!0):!1,intersectsRange:(b,S)=>{if(t.boundsTree){let E=t.boundsTree;return E.shapecast({boundsTraverseOrder:w=>xi.distanceToBox(w),intersectsBounds:(w,A,C)=>C<y&&C<s,intersectsRange:(w,A)=>{for(let C=w,P=w+A;C<P;C++){let T=E.resolveTriangleIndex(C);Z(d,3*T,f,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let R=b,I=b+S;R<I;R++){let L=a.resolveTriangleIndex(R);Z(h,3*L,c,l),h.needsUpdate=!0;let N=h.distanceToTriangle(d,p,g);if(N<y&&(m.copy(p),x&&x.copy(g),y=N,_=R,v=C),N<r)return!0}}}})}else{let E=Zt(t);for(let w=0,A=E;w<A;w++){Z(d,3*w,f,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let C=b,P=b+S;C<P;C++){let T=a.resolveTriangleIndex(C);Z(h,3*T,c,l),h.needsUpdate=!0;let R=h.distanceToTriangle(d,p,g);if(R<y&&(m.copy(p),x&&x.copy(g),y=R,_=C,v=w),R<r)return!0}}}}}),_t.releasePrimitive(h),_t.releasePrimitive(d),y===1/0?null:(n.point?n.point.copy(m):n.point=m.clone(),n.distance=y,n.faceIndex=_,i&&(i.point?i.point.copy(x):i.point=x.clone(),i.point.applyMatrix4(Xr),m.applyMatrix4(Xr),i.distance=m.sub(i.point).length(),i.faceIndex=v),n)}function Ac(){return typeof SharedArrayBuffer<"u"}var _i=new O.constructor,Yr=new O.constructor,Ee=new Me(()=>new V),kn=new V,Ln=new V,Ya=new V,Ka=new V,qa=!1;function Tc(a,t,e,n){if(qa)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");qa=!0;let i=a._roots,r=t._roots,s,o=0,l=0,c=new D().copy(e).invert();for(let u=0,f=i.length;u<f;u++){_i.setBuffer(i[u]),l=0;let h=Ee.getPrimitive();q(0,_i.float32Array,h),h.applyMatrix4(c);for(let d=0,p=r.length;d<p&&(Yr.setBuffer(r[d]),s=Gt(0,0,e,c,n,o,l,0,0,h),Yr.clearBuffer(),l+=r[d].length,!s);d++);if(Ee.releasePrimitive(h),_i.clearBuffer(),o+=i[u].length,s)break}return qa=!1,s}function Gt(a,t,e,n,i,r=0,s=0,o=0,l=0,c=null,u=!1){let f,h;u?(f=Yr,h=_i):(f=_i,h=Yr);let d=f.float32Array,p=f.uint32Array,m=f.uint16Array,g=h.float32Array,x=h.uint32Array,y=h.uint16Array,_=a*2,v=t*2,b=J(_,m),S=J(v,y),E=!1;if(S&&b)u?E=i(nt(t,x),st(t*2,y),nt(a,p),st(a*2,m),l,s+t,o,r+a):E=i(nt(a,p),st(a*2,m),nt(t,x),st(t*2,y),o,r+a,l,s+t);else if(S){let w=Ee.getPrimitive();q(t,g,w),w.applyMatrix4(e);let A=ot(a),C=lt(a,p);q(A,d,kn),q(C,d,Ln);let P=w.intersectsBox(kn),T=w.intersectsBox(Ln);E=P&&Gt(t,A,n,e,i,s,r,l,o+1,w,!u)||T&&Gt(t,C,n,e,i,s,r,l,o+1,w,!u),Ee.releasePrimitive(w)}else{let w=ot(t),A=lt(t,x);q(w,g,Ya),q(A,g,Ka);let C=c.intersectsBox(Ya),P=c.intersectsBox(Ka);if(C&&P)E=Gt(a,w,e,n,i,r,s,o,l+1,c,u)||Gt(a,A,e,n,i,r,s,o,l+1,c,u);else if(C)if(b)E=Gt(a,w,e,n,i,r,s,o,l+1,c,u);else{let T=Ee.getPrimitive();T.copy(Ya).applyMatrix4(e);let R=ot(a),I=lt(a,p);q(R,d,kn),q(I,d,Ln);let L=T.intersectsBox(kn),N=T.intersectsBox(Ln);E=L&&Gt(w,R,n,e,i,s,r,l,o+1,T,!u)||N&&Gt(w,I,n,e,i,s,r,l,o+1,T,!u),Ee.releasePrimitive(T)}else if(P)if(b)E=Gt(a,A,e,n,i,r,s,o,l+1,c,u);else{let T=Ee.getPrimitive();T.copy(Ka).applyMatrix4(e);let R=ot(a),I=lt(a,p);q(R,d,kn),q(I,d,Ln);let L=T.intersectsBox(kn),N=T.intersectsBox(Ln);E=L&&Gt(A,R,n,e,i,s,r,l,o+1,T,!u)||N&&Gt(A,I,n,e,i,s,r,l,o+1,T,!u),Ee.releasePrimitive(T)}}return E}var Kr=new j,Rc=new V,mp={strategy:0,maxDepth:40,maxLeafTris:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null},qr=class a{static serialize(t,e={}){e={cloneBuffers:!0,...e};let n=t.geometry,i=t._roots,r=t._indirectBuffer,s=n.getIndex(),o;return e.cloneBuffers?o={roots:i.map(l=>l.slice()),index:s?s.array.slice():null,indirectBuffer:r?r.slice():null}:o={roots:i,index:s?s.array:null,indirectBuffer:r},o}static deserialize(t,e,n={}){n={setIndex:!0,indirect:!!t.indirectBuffer,...n};let{index:i,roots:r,indirectBuffer:s}=t,o=new a(e,{...n,[Rr]:!0});if(o._roots=r,o._indirectBuffer=s||null,n.setIndex){let l=e.getIndex();if(l===null){let c=new Y(t.index,1,!1);e.setIndex(c)}else l.array!==i&&(l.array.set(i),l.needsUpdate=!0)}return o}get indirect(){return!!this._indirectBuffer}constructor(t,e={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("MeshBVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("MeshBVH: Only BufferGeometries are supported.");if(e=Object.assign({...mp,[Rr]:!1},e),e.useSharedArrayBuffer&&!Ac())throw new Error("MeshBVH: SharedArrayBuffer is not available.");this.geometry=t,this._roots=null,this._indirectBuffer=null,e[Rr]||(ec(this,e),!t.boundingBox&&e.setBoundingBox&&(t.boundingBox=this.getBoundingBox(new V))),this.resolveTriangleIndex=e.indirect?n=>this._indirectBuffer[n]:n=>n}refit(t=null){return(this.indirect?vc:hc)(this,t)}traverse(t,e=0){let n=this._roots[e],i=new Uint32Array(n),r=new Uint16Array(n);s(0);function s(o,l=0){let c=o*2,u=r[c+15]===65535;if(u){let f=i[o+6],h=r[c+14];t(l,u,new Float32Array(n,o*4,6),f,h)}else{let f=o+32/4,h=i[o+6],d=i[o+7];t(l,u,new Float32Array(n,o*4,6),d)||(s(f,l+1),s(h,l+1))}}}raycast(t,e=on,n=0,i=1/0){let r=this._roots,s=this.geometry,o=[],l=e.isMaterial,c=Array.isArray(e),u=s.groups,f=l?e.side:e,h=this.indirect?bc:mc;for(let d=0,p=r.length;d<p;d++){let m=c?e[u[d].materialIndex].side:f,g=o.length;if(h(this,d,m,t,o,n,i),c){let x=u[d].materialIndex;for(let y=g,_=o.length;y<_;y++)o[y].face.materialIndex=x}}return o}raycastFirst(t,e=on,n=0,i=1/0){let r=this._roots,s=this.geometry,o=e.isMaterial,l=Array.isArray(e),c=null,u=s.groups,f=o?e.side:e,h=this.indirect?Mc:gc;for(let d=0,p=r.length;d<p;d++){let m=l?e[u[d].materialIndex].side:f,g=h(this,d,m,t,n,i);g!=null&&(c==null||g.distance<c.distance)&&(c=g,l&&(g.face.materialIndex=u[d].materialIndex))}return c}intersectsGeometry(t,e){let n=!1,i=this._roots,r=this.indirect?Ec:xc;for(let s=0,o=i.length;s<o&&(n=r(this,s,t,e),!n);s++);return n}shapecast(t){let e=_t.getPrimitive(),n=this.indirect?pc:uc,{boundsTraverseOrder:i,intersectsBounds:r,intersectsRange:s,intersectsTriangle:o}=t;if(s&&o){let f=s;s=(h,d,p,m,g)=>f(h,d,p,m,g)?!0:n(h,d,this,o,p,m,e)}else s||(o?s=(f,h,d,p)=>n(f,h,this,o,d,p,e):s=(f,h,d)=>d);let l=!1,c=0,u=this._roots;for(let f=0,h=u.length;f<h;f++){let d=u[f];if(l=ic(this,f,r,s,i,c),l)break;c+=d.byteLength}return _t.releasePrimitive(e),l}bvhcast(t,e,n){let{intersectsRanges:i,intersectsTriangles:r}=n,s=_t.getPrimitive(),o=this.geometry.index,l=this.geometry.attributes.position,c=this.indirect?p=>{let m=this.resolveTriangleIndex(p);Z(s,m*3,o,l)}:p=>{Z(s,p*3,o,l)},u=_t.getPrimitive(),f=t.geometry.index,h=t.geometry.attributes.position,d=t.indirect?p=>{let m=t.resolveTriangleIndex(p);Z(u,m*3,f,h)}:p=>{Z(u,p*3,f,h)};if(r){let p=(m,g,x,y,_,v,b,S)=>{for(let E=x,w=x+y;E<w;E++){d(E),u.a.applyMatrix4(e),u.b.applyMatrix4(e),u.c.applyMatrix4(e),u.needsUpdate=!0;for(let A=m,C=m+g;A<C;A++)if(c(A),s.needsUpdate=!0,r(s,u,A,E,_,v,b,S))return!0}return!1};if(i){let m=i;i=function(g,x,y,_,v,b,S,E){return m(g,x,y,_,v,b,S,E)?!0:p(g,x,y,_,v,b,S,E)}}else i=p}return Tc(this,t,e,i)}intersectsBox(t,e){return Kr.set(t.min,t.max,e),Kr.needsUpdate=!0,this.shapecast({intersectsBounds:n=>Kr.intersectsBox(n),intersectsTriangle:n=>Kr.intersectsTriangle(n)})}intersectsSphere(t){return this.shapecast({intersectsBounds:e=>t.intersectsBox(e),intersectsTriangle:e=>e.intersectsSphere(t)})}closestPointToGeometry(t,e,n={},i={},r=0,s=1/0){return(this.indirect?wc:_c)(this,t,e,n,i,r,s)}closestPointToPoint(t,e={},n=0,i=1/0){return rc(this,t,e,n,i)}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(n=>{q(0,new Float32Array(n),Rc),t.union(Rc)}),t}};function Za(a,t,e){return a===null?null:(a.point.applyMatrix4(t.matrixWorld),a.distance=a.point.distanceTo(e.ray.origin),a.object=t,a)}var Cc=rr||null,dx=parseInt(fr)>=166,Zr=new un,Pc=new M,Ic=new D,gp=Rt.prototype.raycast,yp=Cc!==null?Cc.prototype.raycast:null,kc=new M,ht=new Rt,$r=[];function Lc(a,t){this.isBatchedMesh?xp.call(this,a,t):_p.call(this,a,t)}function xp(a,t){if(this.boundsTrees){let e=this.boundsTrees,n=this._drawInfo,i=this._drawRanges,r=this.matrixWorld;ht.material=this.material,ht.geometry=this.geometry;let s=ht.geometry.boundsTree,o=ht.geometry.drawRange;ht.geometry.boundingSphere===null&&(ht.geometry.boundingSphere=new et);for(let l=0,c=n.length;l<c;l++){if(!this.getVisibleAt(l))continue;let u=n[l].geometryIndex;if(ht.geometry.boundsTree=e[u],this.getMatrixAt(l,ht.matrixWorld).premultiply(r),!ht.geometry.boundsTree){this.getBoundingBoxAt(u,ht.geometry.boundingBox),this.getBoundingSphereAt(u,ht.geometry.boundingSphere);let f=i[u];ht.geometry.setDrawRange(f.start,f.count)}ht.raycast(a,$r);for(let f=0,h=$r.length;f<h;f++){let d=$r[f];d.object=this,d.batchId=l,t.push(d)}$r.length=0}ht.geometry.boundsTree=s,ht.geometry.drawRange=o,ht.material=null,ht.geometry=null}else yp.call(this,a,t)}function _p(a,t){if(this.geometry.boundsTree){if(this.material===void 0)return;Ic.copy(this.matrixWorld).invert(),Zr.copy(a.ray).applyMatrix4(Ic),kc.setFromMatrixScale(this.matrixWorld),Pc.copy(Zr.direction).multiply(kc);let e=Pc.length(),n=a.near/e,i=a.far/e,r=this.geometry.boundsTree;if(a.firstHitOnly===!0){let s=Za(r.raycastFirst(Zr,this.material,n,i),this,a);s&&t.push(s)}else{let s=r.raycast(Zr,this.material,n,i);for(let o=0,l=s.length;o<l;o++){let c=Za(s[o],this,a);c&&t.push(c)}}}else gp.call(this,a,t)}function Dc(a={}){return this.boundsTree=new qr(this,a),this.boundsTree}function vp(a,t,e){let n=a(t);return[n.p[0]-n.dir[1]*e,n.p[1],n.p[2]+n.dir[0]*e]}var vi={impl:null},bp=1.2,ue={routeAt:null,len:0};function Uc(a,t){if(t.wx===void 0||t.ws!==t.s){let e=vp(a,t.s,t.o);t.wx=e[0],t.wy=e[1],t.wz=e[2],t.ws=t.s}}function $a(a,t,e,n,i){let r=u=>{let f=a(u).p;return(f[0]-e)**2+(f[2]-n)**2},s=i===void 0?0:Math.max(0,i-30),o=i===void 0?t:Math.min(t,i+30),l=s,c=1/0;for(let u=s;u<=o;u+=.5){let f=r(u);f<c&&(c=f,l=u)}for(let u=Math.max(0,l-.5);u<=Math.min(t,l+.5);u+=.05){let f=r(u);f<c&&(c=f,l=u)}return l}var Mp=()=>!!vi.impl&&vi.impl.ready();function Ja(a,t){return Uc(a,t),[t.wx,t.wy,t.wz]}function Nc(a,t,e,n,i,r,s){let o=$a(a,t,n,i,s),l=a(o);e.s=o,e.o=(n-l.p[0])*-l.dir[1]+(i-l.p[2])*l.dir[0],e.wx=n,e.wz=i,e.wy=r??l.p[1],e.ws=o}function ja(a,t,e,n,i,r=40){ue.routeAt=a,ue.len=t,Uc(a,e);let s={x:e.wx,y:e.wy,z:e.wz},o=s.x,l=s.z;if(Mp()){let c=vi.impl;if(!c.step(s,n,i)){let u=s.x+n,f=s.z+i,h=a($a(a,t,u,f,e.s));if(Math.hypot(u-h.p[0],f-h.p[2])<bp)s.y=c.ground(u,f,s.y,1.3)??h.p[1],s.x=u,s.z=f;else if(!c.slide(s,n,i))return 0}Nc(a,t,e,s.x,s.z,s.y,e.s)}else{let c=s.x+n,u=s.z+i,f=$a(a,t,c,u,e.s),h=a(f),d=(c-h.p[0])*-h.dir[1]+(u-h.p[2])*h.dir[0];if(Math.abs(d)>r||Math.hypot(c-h.p[0],u-h.p[2])>r+1)return 0;Nc(a,t,e,c,u,void 0,e.s)}return Math.hypot(e.wx-o,e.wz-l)}Rt.prototype.raycast=Lc;Nt.prototype.computeBoundsTree=Dc;var Bc=.35,Mi=.65,Sp=.9,$t={root:null,list:[],at:-1e9};var jr=a=>{$t.root=a,$t.list=[],$t.at=-1e9},Ep=a=>{for(let t=a;t;t=t.parent)if(!t.visible)return!1;return!0},wp=a=>{let t=Array.isArray(a)?a[0]:a;return!!t&&!(t.transparent&&t.opacity<.9)&&!t.wireframe};function Qa(){let a=performance.now();if($t.root&&a-$t.at>2e3){$t.at=a;let t=[];$t.root.traverse(e=>{let n=e;if(e.isInstancedMesh&&e.count>400||!n.isMesh||e.isSkinnedMesh||e.userData.noCollide||!wp(n.material)||!Ep(e))return;let i=n.geometry;!i?.attributes?.position||(Array.isArray(n.material)?n.material[0]:n.material).side===$n||(i.boundingSphere||i.computeBoundingSphere(),!i.boundsTree&&i.attributes.position.count>60&&i.computeBoundsTree(),t.push(e))}),$t.list=t}return $t.list}var bi=new pn;bi.firstHitOnly=!0;var Fc=new M,Ap=new M,Jr=new et,Wt=null;function Qr(a,t,e,n,i,r,s){bi.set(Fc.set(a,t,e),Ap.set(n,i,r)),bi.near=0,bi.far=s;let o=null;for(let l of Qa()){let c=l,u=c.geometry.boundingSphere;if(u&&!l.isInstancedMesh&&(Jr.copy(u).applyMatrix4(l.matrixWorld),Jr.radius<.25||Jr.center.distanceTo(Fc)>Jr.radius+s))continue;let f=bi.intersectObject(l,!1);f.length&&(o===null||f[0].distance<o)&&(o=f[0].distance,Wt=l)}return o}var ts=()=>!!$t.root&&Qa().length>0;function Dn(a,t,e){let n=Qr(a,e+1.2,t,0,-1,0,1.2+Sp+.05);return n===null?null:e+1.2-n}function Oe(a,t,e){let n=Math.hypot(t,e);if(n<1e-6)return!1;let i=t/n,r=e/n;for(let o of[Mi+.05,1.5])if(Qr(a.x,a.y+o,a.z,i,0,r,n+Bc)!==null)return!1;let s=Dn(a.x+t,a.z+e,a.y);return s===null||s>a.y+Mi?!1:(a.x+=t,a.z+=e,a.y=s,!0)}function Tp(a,t,e){return Oe(a,t,e)||Math.abs(t)>1e-6&&Oe(a,t,0)||Math.abs(e)>1e-6&&Oe(a,0,e)}vi.impl={ready:ts,step:Oe,slide:Tp,ground:(a,t,e,n=Mi)=>{let i=Dn(a,t,e+Math.max(0,n-Mi));return i!==null&&i<=e+n?i:null}};typeof window<"u"&&new URLSearchParams(location.search).has("debug")&&(window.__collide={groundAt:Dn,tryStep:Oe,ready:ts,count:()=>Qa().length,top:(a,t)=>{Wt=null;let e=Qr(a,2e3,t,0,-1,0,4e3);return e===null?null:[+(2e3-e).toFixed(2),Wt?.type,Wt?.geometry?.type]},side:a=>{let t=ue.routeAt;return t?[1,-1].map(e=>{let n={s:a,o:0},i=t(a).dir;for(let o=0;o<120;o++)ja(t,ue.len,n,-i[1]*e*.25,i[0]*e*.25);let r=Ja(t,n),s=t(a).p;return+Math.hypot(r[0]-s[0],r[2]-s[2]).toFixed(1)}):null},walkRoute:()=>{let a=ue.routeAt;if(!a)return"rota yok";let t={s:0,o:0},e=[],n=[];for(let i=.25;i<=ue.len;i+=.25){let r=a(i).p,s=Ja(a,t),o={x:s[0],y:s[1],z:s[2]};ja(a,ue.len,t,r[0]-o.x,r[2]-o.z),Math.hypot(r[0]-t.wx,r[2]-t.wz)>.05&&(e.push(+i.toFixed(1)),n.length<12&&n.push(i.toFixed(1)+":"+Rp(o,r[0]-o.x,r[2]-o.z)),t.s=i,t.o=0,t.ws=void 0,t.wx=void 0)}return{len:ue.len,bad:e.length,why:n}}});function Rp(a,t,e){let n=Math.hypot(t,e)||1e-6,i=t/n,r=e/n,s=l=>{let c="";for(let u=l;u&&c.length<60;u=u.parent)c+=(u.name||u.type)+"<";return c};for(let l of[Mi+.05,1.5])if(Wt=null,Qr(a.x,a.y+l,a.z,i,0,r,n+Bc)!==null)return"wall@"+l+" "+s(Wt)+" "+(Wt?.geometry?.type??"")+JSON.stringify(Wt?.geometry?.parameters??{}).slice(0,80)+" @"+(Wt?Wt.getWorldPosition(new M).toArray().map(c=>c.toFixed(1)).join(","):"")+" mat="+(Wt?.material?.color?.getHexString()??"");let o=Dn(a.x+t,a.z+e,a.y);return o===null?"noground y="+a.y.toFixed(2):"step "+(o-a.y).toFixed(2)}var to=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],es=class{constructor(t,e,n=.8,i=34,r=2600){this.bas=t;this.adim=e;this.s=n;this.R=i;this.enCok=r;this.h=new Map;this.q=[];this.n=0;this.kenar=new Map;let s={i:0,j:0,y:t[2]};this.h.set("0,0",s),this.q.push(s)}get boyut(){return this.h.size}p(t){return[this.bas[0]+t.i*this.s,this.bas[1]+t.j*this.s,t.y]}ilerle(t){for(;this.n<this.q.length&&this.h.size<this.enCok;){if(!t())return!1;let e=this.q[this.n++],n=this.p(e);for(let i=0;i<4;i++){let r=e.i+to[i][0],s=e.j+to[i][1],o=`${r},${s}`;if(this.h.has(o)||Math.hypot(r,s)*this.s>this.R)continue;let l=this.adim(n,this.bas[0]+r*this.s,this.bas[1]+s*this.s);if(l===null)continue;let c={i:r,j:s,y:l};this.h.set(o,c),this.q.push(c)}}return!0}hucre(t,e){return this.h.get(`${Math.round((t-this.bas[0])/this.s)},${Math.round((e-this.bas[1])/this.s)}`)}at(t,e,n,i=.6){let r=this.hucre(t,e);return r&&Math.abs(r.y-n)<i?r.y:null}yakin(t,e,n,i=4,r=3){let s=i,o=null;for(let l of this.h.values()){let c=this.p(l),u=Math.hypot(c[0]-t,c[1]-e);u<s&&Math.abs(l.y-n)<r&&(s=u,o=c)}return o}gecer(t,e){let n=`${t.i},${t.j},${e.i},${e.j}`,i=this.kenar.get(n);if(i===void 0){let r=this.p(e),s=this.adim(this.p(t),r[0],r[1]);i=s!==null&&Math.abs(s-e.y)<.7,this.kenar.set(n,i)}return i}acik(t,e){let n=Math.max(1,Math.ceil(Math.hypot(e[0]-t[0],e[1]-t[1])/this.s)),i=t;for(let r=1;r<=n;r++){let s=t[0]+(e[0]-t[0])*r/n,o=t[1]+(e[1]-t[1])*r/n,l=this.adim(i,s,o);if(l===null)return!1;i=[s,o,l]}return!0}yol(t,e){let n=this.hucre(t[0],t[1]),i=this.hucre(e[0],e[1]);if(!n||!i)return null;let r=new Map([[n,0]]),s=new Map,o=[n],l=new Set,c=u=>r.get(u)+Math.hypot(u.i-i.i,u.j-i.j);for(;o.length;){let u=0;for(let h=1;h<o.length;h++)c(o[h])<c(o[u])&&(u=h);let f=o.splice(u,1)[0];if(!l.has(f)){if(l.add(f),f===i){let h=[this.p(f)];for(let d=f;d=s.get(d);)h.push(this.p(d));return h.reverse()}for(let[h,d]of to){let p=this.h.get(`${f.i+h},${f.j+d}`);if(!p||l.has(p))continue;let m=r.get(f)+Math.hypot(h,d);m>=(r.get(p)??1/0)||!this.gecer(f,p)||(r.set(p,m),s.set(p,f),o.push(p))}}}return null}};function zc(a,t,e,[n,i],r=7,s=St.length){let o=ai(r),l=y=>y[o()*y.length|0],c=[],u=St.map((y,_)=>_).sort(()=>o()-.5).slice(0,s),f=0,h=y=>{let _=u[f++%u.length],v=St[_];return{tip:_,olcek:v.cocuk?.9+o()*.15:.965+o()*.07,hiz:0,faz:o(),x:0,z:0,yaw:0,telefon:!1,canta:!v.cocuk&&o()<.3,renk:[l(ti),v.yasli?l(ni):l(ei),gn[f*5%gn.length],l(ii),l(ri),l(si)],...y}},d=t.map(y=>a.yakin(y.at[0],y.at[1],y.y??e[2],2.5,y.y===void 0?60:2)).map((y,_)=>({p:y,d:t[_]})).filter(y=>!!y.p);if(!d.length)return c;let p=y=>St[y].yasli?"yuruYasli":"yuruRahat",m=(y,_,v)=>{let b=a.at(y,_,v,.8);return b!==null&&[[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([S,E])=>a.at(y+S,_+E,b)!==null)?b:null},g=(y,_)=>{let v=Math.ceil(Math.hypot(_[0]-y[0],_[1]-y[1])/.25),b=y[2];for(let S=1;S<=v;S++){let E=a.at(y[0]+(_[0]-y[0])*S/v,y[1]+(_[1]-y[1])*S/v,b,.5);if(E===null)return!1;b=E}return Math.abs(b-_[2])<.3&&(a.acik?.(y,_)??!0)},x=[];for(let y=0,_=0;y<400&&_<n;y++){let{p:v,d:b}=d[(_*3+(y/8|0))%d.length],S=[];for(let T=0;T<24&&S.length<3;T++){let R=o()*6.28,I=1.9+o()*3,L=v[0]+Math.cos(R)*I,N=v[1]+Math.sin(R)*I,z=m(L,N,v[2]);if(z===null||Math.hypot(L-e[0],N-e[1])<3)continue;let Q=[L,N,z];x.some(K=>Math.abs(K[2]-z)<2&&Math.hypot(K[0]-L,K[1]-N)<1)||S.length&&(S.some(K=>Math.hypot(K[0]-L,K[1]-N)<1)||!g(S[S.length-1],Q)||!g(Q,S[0]))||S.push(Q)}if(!S.length)continue;_++,x.push(...S);let E=T=>Math.atan2(b.mark[0]-T[0],b.mark[2]-T[1])+(o()-.5)*.4,w=h({klip:"dur",x:S[0][0],z:S[0][1],y:S[0][2]}),A=St[w.tip],C=T=>!A.cocuk&&(_+T)%5<2?"foto":A.yasli?T%2?"elArkada":"bak":!A.cocuk&&o()<.12?"mesaj":["goster","bak","elArkada"][o()*(A.cocuk?2:3)|0],P=S.map((T,R)=>C(R));w.prog=Ma(S.map((T,R)=>({x:T[0],z:T[1],y:T[2],yaw:E(T),yap:oi[P[R]](o)})),A.yasli?.55:.8,p(w.tip)),w.yaw=w.prog.isler[0].yaw0,w.telefon=P.some(Tr),c.push(w)}for(let y=0,_=0;y<12&&_<i;y++){let v=d[y%d.length].p,b=y%3?d[(y*2+1)%d.length].p:e;if(Math.hypot(v[0]-b[0],v[1]-b[1])<9)continue;let S=a.yol(v,b);if(!S||S.length<8)continue;for(let R=0;R<6;R++)for(let I=1;I<S.length-1;I++){let L=(S[I-1][0]+S[I][0]+S[I+1][0])/3,N=(S[I-1][1]+S[I][1]+S[I+1][1])/3,z=a.at(L,N,S[I][2]);z!==null&&(S[I]=[L,N,z])}let E=S.map(R=>[R[0],R[1]]),w=[0];for(let R=1;R<E.length;R++)w.push(w[R-1]+Math.hypot(E[R][0]-E[R-1][0],E[R][1]-E[R-1][1]));_++;let A=h({klip:"yuruRahat",y:v[2]}),C=St[A.tip],P=w[w.length-1];A.klip=p(A.tip),A.yol={pts:E,cum:w,L:P,ys:S.map(R=>R[2])},A.hiz=C.yasli?.6:.85+o()*.2,A.faz=o()*P*2,c.push(A);let T=[];for(let{p:R,d:I}of d){let L=-1,N=3.5;if(E.forEach((Qt,te)=>{let Ge=Math.hypot(Qt[0]-R[0],Qt[1]-R[1]);Ge<N&&Math.abs(S[te][2]-R[2])<1.5&&w[te]>1.5&&w[te]<P-1.5&&(N=Ge,L=te)}),L<1||T.length>2)continue;let z=T.length%2===1,Q=z?2*P-w[L]:w[L];if(T.some(Qt=>Math.abs(Qt.s-Q)<3))continue;let K=Math.atan2(E[L+1][0]-E[L-1][0],E[L+1][1]-E[L-1][1])+(z?Math.PI:0),Pt=Math.atan2(I.mark[0]-E[L][0],I.mark[2]-E[L][1])-K,Bt=!C.cocuk&&T.length%2===0?"foto":o()<.5?"goster":"bak";Tr(Bt)&&(A.telefon=!0),T.push({s:Q,don:Math.atan2(Math.sin(Pt),Math.cos(Pt)),yap:oi[Bt](o)})}T.length||T.push({s:P/2,don:(o()-.5)*2,yap:oi.bak(o)}),A.prog=Sa(P,A.hiz,A.klip,T)}return c}var Cp={low:[3,1,3],medium:[5,2,5],high:[6,3,7]},Pp=a=>{let t=7;for(let e=0;e<a.length;e++)t=Math.imul(t,31)+a.charCodeAt(e)|0;return Math.abs(t)%99991};function Oc(a,t,e,n,i=""){let r=Cp[n],s=Math.min(1,a.boyut/160),o=[];for(let l of e){let c=a.yakin(l.x,l.z,l.y,9,9);c&&o.push({at:[c[0],c[1]],y:c[2],mark:[l.x,l.y,l.z]})}if(o.length<3)for(let[l,c]of[[9,0],[-9,0],[0,9],[0,-9],[6,6],[-6,-6]]){let u=a.yakin(t.x+l,t.z+c,a.bas[2],4,5);u&&o.push({at:[u[0],u[1]],y:u[2],mark:[u[0]+l,u[2]+2,u[1]+c]})}return zc(a,o,a.bas,[Math.max(1,Math.round(r[0]*s)),Math.round(r[1]*s)],Pp(i)+o.length,r[2])}var ns=(a=0,t=0,e=0)=>({x:a,y:0,z:t,yaw:e,speed:0,talking:!1,point:null}),Ip=a=>Math.atan2(Math.sin(a),Math.cos(a)),kp=a=>a*a*(3-2*a),Lp=.35,Dp=.25,Hc=4.2,Np=10;function Up(a,t="yuru",e=0){let n={t:0,x:a.current.x,z:a.current.z,yol:0,klip:"dur",t0:-9,klip2:"dur",yol2:0,faz2:0,hedef:null,hedefT:0,don:0},i=(r,s)=>r==="isaret"?Math.min(.999,Math.max(0,s-n.t0)/Hc):s/6+e;return(r,s)=>{let o=a.current,l=Math.max(0,Math.min(.1,r-n.t)),c=Math.hypot(o.x-n.x,o.z-n.z);n.t=r,c<1&&(n.yol+=c),n.x=o.x,n.z=o.z,o.point!==n.hedef&&(n.hedef=o.point,n.hedefT=r);let u=o.speed>.25?o.yuru??t:o.point&&(r-n.hedefT)%Np<Hc?"isaret":o.talking?"konus":o.klip??"dur";u!==n.klip&&r-n.t0>Dp&&(n.klip2=n.klip,n.yol2=n.yol,n.faz2=i(n.klip,r),n.klip=u,n.t0=r);let f=o.point&&!qt(n.klip)?Math.max(-1.1,Math.min(1.1,Ip(Math.atan2(-(o.point.x-o.x),-(o.point.z-o.z))-o.yaw))):0;n.don+=(f-n.don)*(1-Math.exp(-l*5)),s.x=o.x,s.y=o.gizli?Cl:o.y,s.z=o.z,s.yaw=o.yaw+Math.PI+n.don,s.yol=n.yol,s.klip=n.klip,s.faz=i(n.klip,r);let h=(r-n.t0)/Lp;h<1&&(s.pay=1-kp(Math.max(0,h)),s.klip2=n.klip2,s.yol2=n.yol2,s.faz2=n.faz2)}}function is(a,t,e={},n=1,i){let r=ai(n*7919+a),s=c=>c[r()*c.length|0],o=St[a],l=[e.ten??s(ti),e.sac??s(o.yasli?ni:ei),e.ust??s(gn),e.alt??s(ii),e.ayak??s(ri),e.aksan??s(si)];return{tip:a,olcek:o.cocuk?1:.97+r()*.06,hiz:0,faz:r(),x:0,z:0,yaw:0,klip:"dur",telefon:!1,canta:!1,renk:l,canli:Up(t,i??(o.yasli?"yuruYasli":"yuruRahat"),r())}}var Fp=a=>typeof a=="string"?parseInt(a.slice(1),16):a,eo=a=>Object.fromEntries(Object.entries(a).filter(([t,e])=>t!=="tip"&&t!=="telefon"&&e!==void 0).map(([t,e])=>[t,Fp(e)])),rs=[],Jt=null,Si=[],Gc=!1,Bp=new URLSearchParams(location.search).has("debug"),Vc=()=>{};window.mirasKisi=(a,t)=>{let e={konus:!1},n={current:ns()};return rs.push({grup:a,rig:n,d:e,t:0,ilk:!0,kisi:{...is(t.tip,n,eo(t),rs.length+1),telefon:!!t.telefon}}),e};var Wc=(a,t)=>Si.some(e=>Math.hypot(e.rig.current.x-a,e.rig.current.z-t)<1);function Ei(a=!1){Jt?.grup.removeFromParent(),Jt?.birak(),Jt=null,Si=[],Gc||(Gc=a)}function zp(a,t){let e=a.rig.current,n=(t-a.t)/1e3;a.grup.updateWorldMatrix(!0,!1);let i=a.grup.matrixWorld.elements,r=Math.hypot(i[12]-e.x,i[14]-e.z);if(n>.004){let l=r<1&&n<.5?r/n:0;e.speed+=(l-e.speed)*Math.min(1,n*8),a.t=t}e.x=i[12],e.y=i[13],e.z=i[14];let s=Math.atan2(i[8],i[10])-Math.PI,o=Math.atan2(Math.sin(s-e.yaw),Math.cos(s-e.yaw));e.yaw+=a.ilk||n>.5||a.d.sabit?o:n>0?o*(1-Math.exp(-n*8)):0,a.ilk=!1,e.talking=a.d.konus,e.klip=a.d.klip,e.yuru=a.d.yuru,a.d.sabit&&(e.speed=0),e.gizli=!1;for(let l=a.grup;l;l=l.parent)l.visible||(e.gizli=!0)}var Op=a=>{for(;a.parent;)a=a.parent;return a};function Xc(a,t,e){if(Gc||!rs.length)return!1;try{let n=performance.now(),i=rs.filter(s=>Op(s.grup)===a);if(!i.length)return Jt?.grup.parent===a&&Ei(),!1;for(let s of i)zp(s,n);(!Jt||Jt.grup.parent!==a||i.length!==Si.length||i.some((s,o)=>s!==Si[o]))&&(Ei(),e(a),Si=i,Jt=new _n(i.map(s=>s.kisi),!1),a.add(Jt.grup));for(let s of Jt.grup.children)s.raycast!==Vc&&(s.raycast=Vc);let r=Bp&&window.__kisiBak;if(r){let s=i[r[0]%i.length].rig.current;s.gizli=!1;let o=s.yaw+Math.PI+r[2];t.position.set(s.x+Math.sin(o)*r[1],s.y+1.6,s.z+Math.cos(o)*r[1]),t.lookAt(s.x,s.y+1,s.z)}return t.updateMatrixWorld(),Jt.kare(n/1e3,t),!0}catch(n){return Ei(!0),console.warn("ki\u015Filer kapat\u0131ld\u0131",n),!1}}var Yc=10,Hp=a=>[a>>16,a>>8&255,a&255].map(t=>Math.pow(t/255,2.2));async function Vp(a){let[t,e]=await Promise.all([fetch(`${li}k${a}.bin`).then(o=>o.arrayBuffer()),new Promise((o,l)=>{let c=new Image;c.onload=()=>o(c),c.onerror=l,c.src=`${li}k${a}.webp`})]),n=Er(t),i=mn*12,r=new Float32Array(i*Kt.length*gt);br(n.kemik,(o,l)=>{r[o]=l},n.tel);let s={};for(let o of Kt)qt(o)&&(s[o]=vr(n.kemik,o));return{I:n,M:r,W:i,adim:s,duzey:n.duzey.slice(1).map(o=>({L:o,index:o.index.filter((l,c,u)=>o.nor[u[c-c%3]*4+3]<Mr.telefon),doku:wa(e,o.uv),P:new Float32Array(o.pos.length/4*6)}))}}var no=new Map;window.mirasKoseler=(a,t)=>{no.has(a.tip)||no.set(a.tip,Vp(a.tip));let e=is(a.tip,{current:ns()},eo(a),t),n=e.renk.map(Hp),i=null;no.get(a.tip).then(s=>{i=s}).catch(()=>{});let r=[];return{boyut:s=>i?i.duzey[s?1:0].index.length*Yc:0,yaz(s,o,l,c,u,f,h,d,p){if(!i)return o;let{L:m,index:g,P:x}=i.duzey[p?1:0],y=Sr*32767*e.olcek,_=Math.PI-f,v=Math.sin(_),b=Math.cos(_),S=i.adim[h]?d/(i.adim[h]*e.olcek):d,E=Math.floor((S%1+1)%1*gt),w=(Kt.indexOf(h)*gt+E)*i.W,A=i.M,C=m.pos.length/4;r.length||(r=i.duzey.map(T=>{let R=new Float32Array(T.doku.length);for(let I=0;I<R.length/3;I++){let L=T.L.nor[I*4+3],N=L===Mr.aksan?n[5]:L===Mr.sabit?[1,1,1]:n[L]??[1,1,1];for(let z=0;z<3;z++)R[I*3+z]=Math.pow(Math.min(1,T.doku[I*3+z]*N[z]*3),1/2.2)}return R}));let P=r[p?1:0];for(let T=0;T<C;T++){let R=m.pos[T*4]/32767*y,I=m.pos[T*4+1]/32767*y,L=m.pos[T*4+2]/32767*y,N=m.nor[T*4]/127,z=m.nor[T*4+1]/127,Q=m.nor[T*4+2]/127,K=0,Pt=0,Bt=0,Qt=0,te=0,Ge=0,Ri=0;for(let Ci=0;Ci<2;Ci++){let he=m.agirlik[T*4+Ci];if(!he)continue;K+=he;let tt=w+m.kemik[T*4+Ci]*12,hs=e.olcek;Pt+=he*(A[tt]*R+A[tt+1]*I+A[tt+2]*L+A[tt+3]*hs),Bt+=he*(A[tt+4]*R+A[tt+5]*I+A[tt+6]*L+A[tt+7]*hs),Qt+=he*(A[tt+8]*R+A[tt+9]*I+A[tt+10]*L+A[tt+11]*hs),te+=he*(A[tt]*N+A[tt+1]*z+A[tt+2]*Q),Ge+=he*(A[tt+4]*N+A[tt+5]*z+A[tt+6]*Q),Ri+=he*(A[tt+8]*N+A[tt+9]*z+A[tt+10]*Q)}Pt/=K,Bt/=K,Qt/=K,te/=K,Ge/=K,Ri/=K;let We=T*6;x[We]=l+Pt*b+Qt*v,x[We+1]=c+Bt,x[We+2]=u-Pt*v+Qt*b,x[We+3]=te*b+Ri*v,x[We+4]=Ge,x[We+5]=-te*v+Ri*b}for(let T=0;T<g.length;T++,o+=Yc){let R=g[T],I=R*6,L=R*3;s[o]=x[I],s[o+1]=x[I+1],s[o+2]=x[I+2],s[o+3]=x[I+3],s[o+4]=x[I+4],s[o+5]=x[I+5],s[o+6]=P[L],s[o+7]=P[L+1],s[o+8]=P[L+2],s[o+9]=0}return o}}};var Ve=window,us=new URLSearchParams(location.search),ao=us.has("debug"),io=a=>{ao&&(Ve.__zNot=a)};"updateRange"in Y.prototype||Object.defineProperty(Y.prototype,"updateRange",{get:()=>({offset:0,count:-1})});var Gp=60,Wp=70,Xp=us.get("q")==="low"||matchMedia("(pointer: coarse)").matches?"low":"medium",os=null,ro=!1,ss=0,Ai=null,jt=null,Un=[],Ti=null,yt=new M,Nn=new M,wi=new et,oo=[],so=new pn,as={h:0,s:0,l:0},He=new V;function Yp(a,t){let e=a.material;if(/water|deniz|\bsu\b|\bsea\b/i.test(`${a.name} ${e.name}`))return!0;if(!e.color)return!1;He.setFromBufferAttribute(t.attributes.position).applyMatrix4(a.matrixWorld);let n=He.max.x-He.min.x,i=He.max.z-He.min.z;if(He.max.y-He.min.y>.6||Math.min(n,i)<1.2)return!1;let r=e.color;return new W(r.r,r.g,r.b).getHSL(as),as.h>.42&&as.h<.64&&as.s>.25}var Kp=(a,t,e)=>(so.set(qp.set(a,e+1.5,t),Zp),so.far=1.53,so.intersectObjects(oo,!1).length>0),qp=new M,Zp=new M(0,-1,0),$p=new M,Jp=new M;function Zc(a){let t=(r,s)=>{for(let o=s;o&&o!==Object.prototype;o=Object.getPrototypeOf(o))for(let l of Object.getOwnPropertyNames(o))l in r||Object.defineProperty(r,l,{...Object.getOwnPropertyDescriptor(o,l),configurable:!0})},e=null,n=null;if(a.traverse(r=>{let s=r,o=s.material;s.isMesh&&(e??(e=s)),o?.map&&(n??(n=o.map))}),!e)return;let i=e;t(D.prototype,i.matrixWorld),t(M.prototype,i.position),t(ct.prototype,Object.getPrototypeOf(a)),t(Nt.prototype,Object.getPrototypeOf(i.geometry)),t(Y.prototype,Object.getPrototypeOf(i.geometry.attributes.position)),n&&t(Tt.prototype,Object.getPrototypeOf(n)),"updateRanges"in Tt.prototype||Object.defineProperties(Tt.prototype,{mipmapsAutoUpdate:{value:!0,writable:!0},updateRanges:{get:()=>[]},clearUpdateRanges:{value:()=>{}}}),"encoding"in Tt.prototype||Object.defineProperty(Tt.prototype,"encoding",{get(){return this.colorSpace===Lt?3001:3e3}})}function*jp(a){let t=new Le,e=[],n=i=>{for(let r=i;r;r=r.parent)if(!r.visible)return!1;return!0};a.traverse(i=>{let r=i;r.isMesh&&!r.isSkinnedMesh&&r.geometry?.attributes?.position&&n(r)&&e.push(r)});for(let i of e){let r=i.geometry,s=i,o=r.attributes.position;if(o.count<3||(r.boundingSphere||r.computeBoundingSphere(),!s.isInstancedMesh&&(wi.copy(r.boundingSphere).applyMatrix4(i.matrixWorld),!(wi.radius>=.25)||Math.hypot(wi.center.x-yt.x,wi.center.z-yt.z)-wi.radius>Gp)))continue;let l=new Nt;l.setAttribute("position",o),r.index&&l.setIndex(new Y(r.index.array.slice(),1)),l.setDrawRange(r.drawRange.start,r.drawRange.count),l.boundingSphere=r.boundingSphere.clone(),o.count>60&&l.computeBoundsTree();let c=s.isInstancedMesh?new De(l,void 0,s.count):new Rt(l);s.isInstancedMesh&&(c.instanceMatrix=s.instanceMatrix),c.material=Array.isArray(i.material)?i.material[0]:i.material,c.userData.noCollide=i.userData.noCollide,c.matrixAutoUpdate=c.matrixWorldAutoUpdate=!1,c.matrixWorld.copy(i.matrixWorld),!s.isInstancedMesh&&!Array.isArray(i.material)&&Yp(i,l)?(c.material=new ke({side:Fe}),oo.push(c)):t.add(c),yield}return t}function*Qp(a){yt.copy(Nn),Jp.copy(Nn),oo=[];let t=yield*jp(a);if(jr(t),io(`ayna ${t.children.length}`),yield,!ts())return;let e=null;for(let l=0;l<=5&&e===null;l+=1)e=Dn(yt.x,yt.z,yt.y-1-l);if(io(`g\xF6z ${yt.toArray().map(l=>l.toFixed(1))} zemin ${e}`),e===null||yt.y-e>5.5||yt.y-e<.9)return;yield;let n=new es([yt.x,yt.z,e],(l,c,u)=>{let f={x:l[0],y:l[2],z:l[1]};return Oe(f,c-l[0],u-l[1])&&!Kp(f.x,f.z,f.y)?f.y:null});for(;!n.ilerle(()=>performance.now()<ls);)yield;if(io(`g\xF6z ${yt.toArray().map(l=>l.toFixed(1))} zemin ${e} alan ${n.boyut}`),n.boyut<40)return;let i=Oc(n,yt,[],Xp,location.pathname+(us.get("mekan")??"")),r=yn(),s=i.filter(l=>(xn(l,ls/1e3,r),!Wc(r.x,r.z)));if(!s.length)return;Un=s,jt=new _n(Un,!1),a.add(jt.grup),ao&&(Ve.__ziyaret=Un,Ve.__zGrup=jt.grup);let o=0;if(a.traverse(l=>{l.isLight&&l.visible&&(o+=l.intensity)}),o<.3&&!a.environment){Ti=new Le;let l=new hr("#ffeccf",1.8);l.position.set(40,60,30),Ti.add(new ur("#dfe9f2","#8a7a64",1.9),l),a.add(Ti)}}var ls=0,Kc=0,qc=()=>{};function cs(){jt?.grup.removeFromParent(),jt?.birak(),Ti?.removeFromParent(),jt=null,Ti=null,Un=[],Ai=null,jr(null)}function tm(a,t){let e=performance.now();if(a!==os){let r=0;if(a.traverse(s=>{s.isMesh&&r++}),r<8)return;os&&cs(),os=a,Zc(a),ss=e+1500}let n=t.matrixWorld.elements;Nn.set(n[12],n[13],n[14]);let i=Math.hypot(n[8],n[10])||1;if($p.set(-n[8]/i,0,-n[10]/i),jt){if(Math.hypot(Nn.x-yt.x,Nn.z-yt.z)>Wp||Math.abs(Nn.y-yt.y)>25){cs(),ss=e+1e3;return}for(let s of jt.grup.children)s.raycast!==qc&&(s.raycast=qc);let r=ao&&Ve.__ziyaretBak;if(r){let s=Un[r[0]%Un.length],o=xn(s,e/1e3,yn()),l=o.yaw+r[2];t.position.set(o.x+Math.sin(l)*r[1],o.y+1.6,o.z+Math.cos(l)*r[1]),t.lookAt(o.x,o.y+1.05,o.z),t.updateMatrixWorld()}t.updateMatrixWorld(),jt.kare(e/1e3,t);return}if(!Ai){if(e<ss)return;Ai=Qp(a)}ls=e+Math.max(3,Math.min(40,(e-Kc)*.15)),Kc=e;do if(Ai.next().done){Ai=null,jr(null),ss=e+4e3;break}while(performance.now()<ls)}function em(a){let t=0,e=0,n=0,i=0,r=0,s=8e3;return()=>{let o=performance.now(),l=o-t;if(l<4)return;if(t=o,l>1e3||document.hidden||a.xr?.isPresenting){e=n=0;return}if(s>0){s-=l;return}if(e+=l,n++,e<2500)return;let c=n*1e3/e;if(e=n=0,c>=26){i=0;return}if(++i<2||r>=3||!a.getPixelRatio||!a.setPixelRatio)return;let u=a.getPixelRatio();i=0,r++,s=3e3,u>.5&&a.setPixelRatio(Math.max(.5,u*.75))}}function nm(a){let t=us.has("q")?null:em(a),e=a.render;a.render=function(n,i){if(t?.(),!ro&&n?.isScene&&i?.isPerspectiveCamera)try{tm(n,i)}catch(s){ro=!0;try{cs()}catch{}console.warn("ziyaret\xE7iler kapat\u0131ld\u0131",s)}if(!(n?.isScene&&i?.isPerspectiveCamera&&Xc(n,i,Zc))&&(!jt||n!==os))return e.call(this,n,i);try{return e.call(this,n,i)}catch(s){return ro=!0,cs(),Ei(!0),console.warn("ziyaret\xE7iler kapat\u0131ld\u0131",s),e.call(this,n,i)}}}var im=Ve.__THREE_DEVTOOLS__??(Ve.__THREE_DEVTOOLS__=new EventTarget);im.addEventListener("observe",a=>{let t=a.detail;t?.isWebGLRenderer&&nm(t)});})();
