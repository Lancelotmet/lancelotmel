'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {countries,phoneCountries,normalizePhone} from '@/lib/academy/contact';

export function ContactFields(){
 const phoneInput=useRef<HTMLInputElement>(null);
 const [country,setCountry]=useState('CO'),[phoneCountry,setPhoneCountry]=useState('CO'),[city,setCity]=useState(''),[search,setSearch]=useState(''),[retry,setRetry]=useState(0);
 const [catalog,setCatalog]=useState<{country:string;cities:string[]}|null>(null),[error,setError]=useState('');
 useEffect(()=>{phoneInput.current?.setCustomValidity('');},[phoneCountry]);
 useEffect(()=>{
   const abort=new AbortController();setError('');
   fetch(`/data/locations/${country}.json`,{signal:abort.signal}).then(async r=>{if(!r.ok)throw Error();return r.json();}).then(cities=>setCatalog({country,cities})).catch(e=>{if(e.name!=='AbortError')setError('No se pudo cargar la lista de ciudades. Tus demás datos se conservan.');});
   return()=>abort.abort();
 },[country,retry]);
 const loading=catalog?.country!==country;
 const cities=loading?[]:catalog.cities;
 const fold=(text:string)=>text.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es');
 const visible=useMemo(()=>cities.filter(c=>fold(c).includes(fold(search))).slice(0,300),[cities,search]);
 const selected=phoneCountries.find(c=>c.code===phoneCountry)!;
 return <>
  <label>País de residencia<select name="country" value={country} autoComplete="country" required onChange={e=>{setCountry(e.target.value);setCity('');setSearch('');setCatalog(null);if(phoneCountries.some(c=>c.code===e.target.value))setPhoneCountry(e.target.value);}}>{countries.map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
  <label>Buscar ciudad<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Escribe para filtrar la lista" aria-describedby="city-help" disabled={loading}/></label>
  <label>Ciudad<select name="city" value={city} onChange={e=>setCity(e.target.value)} autoComplete="address-level2" required disabled={loading} aria-describedby="city-help"><option value="">{loading?'Cargando ciudades…':'Elige tu ciudad'}</option>{city&&city!=='__other__'&&!visible.includes(city)&&<option value={city}>{city}</option>}{visible.map(c=><option key={c} value={c}>{c}</option>)}<option value="__other__">Mi ciudad no aparece en la lista</option></select><small id="city-help">{cities.length>300?'La lista muestra hasta 300 coincidencias. Usa la búsqueda para encontrar tu ciudad.':'Las ciudades corresponden al país seleccionado.'}</small></label>
  {city==='__other__'&&<label>Nombre de tu ciudad<input name="otherCity" minLength={2} maxLength={120} required autoComplete="address-level2"/></label>}
  {error&&<div role="alert" className="ac-status ac-error">{error} <button className="ac-button ac-small" type="button" onClick={()=>setRetry(x=>x+1)}>Reintentar</button></div>}
  <label>Indicativo del teléfono<select name="phoneCountry" value={phoneCountry} autoComplete="tel-country-code" onChange={e=>setPhoneCountry(e.target.value)}>{phoneCountries.map(c=><option value={c.code} key={c.code}>{c.name} ({c.dial})</option>)}</select><small>Puedes elegir un país distinto al de residencia.</small></label>
  <label>Teléfono / WhatsApp<input ref={phoneInput} name="phone" type="tel" autoComplete="tel-national" inputMode="tel" placeholder={phoneCountry==='CO'?'300 123 4567':'Tu número de teléfono'} maxLength={25} required onInput={e=>e.currentTarget.setCustomValidity('')} onBlur={e=>{try{if(e.currentTarget.value)normalizePhone(e.currentTarget.value,phoneCountry);e.currentTarget.setCustomValidity('');}catch(error){e.currentTarget.setCustomValidity((error as Error).message);}}}/><small>Indicativo seleccionado: {selected.dial}. Escribe tu número sin repetirlo.</small></label>
  <p className="ac-note">Catálogo de ciudades: <a href="https://github.com/dr5hn/countries-states-cities-database" target="_blank" rel="noreferrer">Countries States Cities Database</a> · <a href="/data/locations/LICENSE.txt" target="_blank">ODbL</a>.</p>
 </>;
}
