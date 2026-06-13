export type ApiResult<T> = 
  | { success: true; data: T } 
  | { success: false; error: string };

export async function fetchJson<T>(url: string): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url);
      if (!response.ok) {
      return { 
        success: false, 
        error: `HTTP Error! Status: ${response.status}` 
      };
    }
    
    const data: T = await response.json();
    return { success: true, data };
    
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown network error" 
    };
  }
}