"use client";
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  Dispatch,
  SetStateAction,
  JSX,
} from "react";

import { useTheme } from "@/tools/useTheme";
import { useSetting } from "@/tools/useSetting";

/* =======================
   TYPES
======================= */

export interface StatusType {
  user: any;
  providerId?: string | number | null;
  setting: {
    theme: "light" | "dark";
    lang: "en" | "am";

    notifications: {
      expireDate: boolean;
      unpaidCheck: boolean;
      longNotSell: boolean;
    };

    // ✅ ALERTS (ONLY PLACE NOW)
    alerts: {
      expired: number;
      unpaid: number;
      longNoSell: number;
    };

    security: {
      twoFactor: boolean;
      strongPassword: boolean;
      newDeviceLogin: boolean;
    };

    backup: {
      daily: boolean;
      weekly: boolean;
      monthly: boolean;
      dailyTime: string;
      folderPath: string;
    };
    reminders: {
      unpaid: number;
      longNoSell: number;
    };
  };
}

/* =======================
   CART TYPES
======================= */

export interface CasherCartItem {
  batch_id?: number;
  variant_id?: number;
  batch_number: string, //   
  name: string;
  tradeName?: string;
  form?: string;
  type?: string;
  specification?: string;
  qty: number;
  price: number;
  vat: number;
  total: number;
}

export interface DailySale {
  items: CasherCartItem[];
  total: number;
  method: "CASH" | "CBE" | "TELEBIRR";
  time: string;
}

/* =======================
   GLOBAL STATE TYPE
======================= */

interface GlobalStateType {
  userVisibility: boolean;
  setUserVisibility: Dispatch<SetStateAction<boolean>>;

  menuVisible: boolean;
  setMenuVisible: Dispatch<SetStateAction<boolean>>;

  status: StatusType;
  setStatus: Dispatch<SetStateAction<StatusType>>;

  casherCart: CasherCartItem[];
  setCasherCart: Dispatch<SetStateAction<CasherCartItem[]>>;

  dailySales: DailySale[];
  setDailySales: Dispatch<SetStateAction<DailySale[]>>;
}

/* =======================
   CONTEXT
======================= */

const GlobalStateContext = createContext<GlobalStateType | undefined>(
  undefined,
);

/* =======================
   PROVIDER
======================= */

export const GlobalStateProvider = ({
  children,
}: {
  children: ReactNode;
}): JSX.Element => {
  const [userVisibility, setUserVisibility] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  /* =======================
     STATUS (WITH ALERTS)
  ======================= */

  const [status, setStatus] = useState<StatusType>({
    user: null,
    providerId: null,
    setting: {
      theme: "light",
      lang: "en",

      notifications: {
        expireDate: true,
        unpaidCheck: true,
        longNotSell: false,
      },

      alerts: {
        expired: 0,
        unpaid: 0,
        longNoSell: 0,
      },

      security: {
        twoFactor: false,
        strongPassword: false,
        newDeviceLogin: true,
      },

      backup: {
        daily: false,
        weekly: false,
        monthly: false,
        dailyTime: "00:00",
        folderPath: "C:\\PharmacyBackup",
      },
      reminders: {
        unpaid: 15,
        longNoSell: 15,
      },
    },
  });

  const [casherCart, setCasherCart] = useState<CasherCartItem[]>([]);
  const [dailySales, setDailySales] = useState<DailySale[]>([]);

  /* hooks */
  useSetting(status, setStatus);
  useTheme(status);

  return (
    <GlobalStateContext.Provider
      value={{
        userVisibility,
        setUserVisibility,

        menuVisible,
        setMenuVisible,

        status,
        setStatus,

        casherCart,
        setCasherCart,

        dailySales,
        setDailySales,
      }}
    >
      {children}
    </GlobalStateContext.Provider>
  );
};

/* =======================
   HOOK
======================= */

export const useGlobalState = (): GlobalStateType => {
  const context = useContext(GlobalStateContext);

  if (!context) {
    throw new Error("useGlobalState must be used within a GlobalStateProvider");
  }

  return context;
};
