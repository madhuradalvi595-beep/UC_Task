import {useState , useEffect} from 'react';
export function setItem(key,value) {
try{
    window.localStorage.setItem(key,JSON.stringify(value));
}
catch(error){
    console.log(error);
}
}
export function getItem(key,value){
    try{
        let stored = window.localStorage.getItem(key);
        return stored ? JSON.parse(stored) : value;
    }
    catch(error){
        console.log(error);
        return value;
    }
}
export function useVault(key,value = []){
const [entries,setEntries] = useState(value);
const [flag,setFlag] = useState(false);
useEffect(()=>{
setEntries(getItem(key,value));
setFlag(true);
},[]);
useEffect(()=>{
if(flag === true)
setItem(key,entries);
},[entries,flag,key]);
return [entries,setEntries];
}