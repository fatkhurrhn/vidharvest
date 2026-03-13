// Fungsi JSONP manual (karena axios ga support JSONP)
const jsonp = (url, data) => {
  return new Promise((resolve, reject) => {
    // Bikin callback name unik
    const callbackName = `jsonp_callback_${Date.now()}`;
    
    // Bikin URL dengan parameter
    const params = new URLSearchParams({
      ...data,
      callback: callbackName
    });
    
    const fullUrl = `${url}?${params.toString()}`;
    
    // Bikin script element
    const script = document.createElement('script');
    script.src = fullUrl;
    
    // Define callback function di window
    window[callbackName] = (response) => {
      // Cleanup
      delete window[callbackName];
      document.body.removeChild(script);
      
      if (response.success) {
        resolve(response);
      } else {
        reject(response);
      }
    };
    
    // Handle error
    script.onerror = () => {
      delete window[callbackName];
      document.body.removeChild(script);
      reject({ success: false, error: 'Network error' });
    };
    
    // Append ke body
    document.body.appendChild(script);
  });
};

// Fungsi untuk nambah data ke Google Sheets via JSONP
export const addDataToSheet = async (data) => {
  try {
    const appsScriptUrl = import.meta.env.VITE_APPS_SCRIPT_URL;
    
    // Pake JSONP instead of axios
    const response = await jsonp(appsScriptUrl, data);
    
    return { success: true, data: response };
  } catch (error) {
    console.error('Error nambah data ke sheet:', error);
    return { 
      success: false, 
      error: error.error || error.message || 'Unknown error'
    };
  }
};

// Test koneksi via JSONP
export const testConnection = async () => {
  try {
    const appsScriptUrl = import.meta.env.VITE_APPS_SCRIPT_URL;
    const response = await jsonp(appsScriptUrl, { test: true });
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: error.error || error.message };
  }
};