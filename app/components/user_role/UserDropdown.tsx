"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

// Define user type
type User = {
  sign_up_id: string; // Or number if your backend uses numbers
  user_name: string;
  email_adress: string;
};

// Props type
type UserDropdownProps = {
  users: User[];
  selectedUser: string | null;
  setSelectedUser: (id: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  theme: "light" | "dark";
  lang: string;
};

export default function UserDropdown({
  users,
  selectedUser,
  setSelectedUser,
  open,
  setOpen,
  theme,
  lang,
}: UserDropdownProps) {
  return (
    <>
      {/* Top Selection Box */}
      <div
        onClick={() => setOpen(!open)}
        className={`flex justify-between items-center w-full p-2 border rounded cursor-pointer 
          ${theme === "light" ? "bg-gray-100" : "bg-gray-600"}`}
      >
        <span>
          {selectedUser
            ? users.find((u) => u.sign_up_id === selectedUser)?.user_name
            : lang === "en"
            ? "Select User"
            : "ተጠቃሚ ይምረጡ"}
        </span>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </div>

      {/* Dropdown Box */}
      {open && (
        <div
          className={`absolute z-10 -mt-1 w-auto px-4 border rounded shadow-2xl overflow-y-auto max-h-48    
            ${theme === "light" ? "bg-gray-100" : "bg-gray-800"}`}
        >
          {users.map((u) => (
            <div
              key={u.sign_up_id}
              onClick={() => {
                setSelectedUser(u.sign_up_id);
                setOpen(false);
              }}
              className={`p-2 cursor-pointer hover:bg-blue-500 hover:text-white ${
                selectedUser === u.sign_up_id
                  ? theme === "light"
                    ? "bg-blue-100"
                    : "bg-blue-300"
                  : ""
              }`}
            >
              {u.user_name} ({u.email_adress})
            </div>
          ))}
        </div>
      )}
    </>
  );
}
