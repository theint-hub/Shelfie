const STORAGE_KEY = "shelfie-items";

function loadItems(){
    try{
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : null;
    } catch (err) {
        return null;
    }
}

function saveItems(list){
    try{
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (err){
        
    }
    
}