const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const DEV_MODE = (import.meta.env.VITE_AUTH_MODE || 'development') === 'development';
const USER = localStorage.getItem('fintwin-user-id') || 'local-user';
export function setAccessToken(token: string) { sessionStorage.setItem('fintwin-access-token', token); }
export function clearAccessToken() { sessionStorage.removeItem('fintwin-access-token'); }
export function hasAccessToken() { return Boolean(sessionStorage.getItem('fintwin-access-token')); }
export async function api<T=any>(path:string, options:RequestInit={}):Promise<T>{
 const token=sessionStorage.getItem('fintwin-access-token');
 const headers:Record<string,string>={'Content-Type':'application/json',...(options.headers as Record<string,string>||{})};
 if(token) headers.Authorization=`Bearer ${token}`;
 if(DEV_MODE) headers['X-User-ID']=USER;
 const response=await fetch(`${API}${path}`,{...options,headers});
 if(!response.ok){if(response.status===401 && token && !DEV_MODE){sessionStorage.removeItem('fintwin-access-token');window.location.reload();}let message=`FinTwin API ${response.status}`;try{const body=await response.json();message=body.detail||message;}catch{message=await response.text()||message;}throw new Error(message);}
 return response.json();
}
