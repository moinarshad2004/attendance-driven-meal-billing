import api from '../api';
import type { MenuDay } from '../types/MenuDay';

export interface SaveMenuDto {
  Id: number;
  Items: string[];
  Rate: number;
}


// Fetch menu from server
export const getMenu = async () => {
  const res = await api.get<MenuDay[]>("/menu/get-menu");
  return res.data;
};

// Save updated menu to server
export const saveMenu = async (menu:SaveMenuDto) => {
   const res=await api.put("/menu/save-menu", menu);
  return res.data;
};
