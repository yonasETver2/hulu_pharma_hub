"use client";

import React, { createContext, useContext, useState } from "react";

export type OrderItem = {
  productId: number;
  rowId: string;
  name: string;
  brandName: string;
  quantity: number;
};

type OrderContextType = {
  items: OrderItem[];
  addOrUpdate: (item: OrderItem) => void;
  updateQty: (rowId: string, qty: number) => void;
  removeItem: (rowId: string) => void;
  clear: () => void;
};

const OrderContext = createContext<OrderContextType | null>(null);

export const OrderProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<OrderItem[]>([]);

  const addOrUpdate = (item: OrderItem) => {
    setItems((prev) => {
      const exists = prev.find((p) => p.rowId === item.rowId);

      if (exists) {
        return prev.map((p) =>
          p.rowId === item.rowId ? { ...p, quantity: item.quantity } : p,
        );
      }

      return [...prev, item];
    });
  };

  const updateQty = (rowId: string, qty: number) => {
    setItems((prev) =>
      prev.map((p) => (p.rowId === rowId ? { ...p, quantity: qty } : p)),
    );
  };

  const removeItem = (rowId: string) => {
    setItems((prev) => prev.filter((p) => p.rowId !== rowId));
  };

  const clear = () => setItems([]);

  return (
    <OrderContext.Provider
      value={{ items, addOrUpdate, updateQty, removeItem, clear }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrder = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("OrderProvider missing");
  return ctx;
};
