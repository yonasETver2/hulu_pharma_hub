// src/hooks/useUserMenu.ts
import { useState } from "react";

export default function useUserMenu() {
  const [menuVisible, setMenuVisible] = useState(false);

  return {
    menuVisible,
    setMenuVisible,
  };
}
