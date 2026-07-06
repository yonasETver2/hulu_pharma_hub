"use client";

import React, { useEffect, useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { getMenuItems } from "@/tools/constants";
import MessageBox from "./MessageBox";
import UserDropdown from "./UserDropdown";
import RoleCheckboxGroup from "./RoleCheckboxGroup";

type Message = { type?: "success" | "error" | "info"; text: string };

export default function AssignRole() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [role_name, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang || "en";

  const menuItems = getMenuItems(lang).map((i) => ({ ...i, id: i.id.toString() }));
  const extraRoleId = "assign_role";

  // Fetch users
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/officeUser");
        const data = await res.json();
        setUsers(data.users || []);
      } catch {
        setMessage({
          type: "error",
          text: lang === "en" ? "Failed to load users" : "ተጠቃሚዎችን መመጣጠን አልተቻለም",
        });
      }
    })();
  }, []);

  const handleRoleChange = (roleId: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  // ✅ handleSelectAll now selects menu + extra checkbox
  const handleSelectAll = (ids: string[]) => {
    setSelectedRoles(ids);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedUser) return setMessage({ type: "error", text: lang === "en" ? "Select a user" : "ተጠቃሚ ይምረጡ" });
    if (selectedRoles.length === 0) return setMessage({ type: "error", text: lang === "en" ? "Select at least one role" : "ቢያንስ አንድ ድርሻ ይምረጡ" });
    if (!role_name.trim() || !description.trim()) return setMessage({ type: "error", text: lang === "en" ? "Role name and description required" : "የድርሻ ስም እና ገለፃ አስፈላጊ ናቸው" });

    setLoading(true);
    setMessage({ type: undefined, text: "" });

    try {
      const res = await fetch("/api/assignRole", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sign_up_id: selectedUser,
          role_name,
          description,
          menu_ids: selectedRoles,
        }),
      });

      const data = await res.json();
      setMessage({ type: res.ok ? "success" : "error", text: data.message });
    } catch {
      setMessage({ type: "error", text: lang === "en" ? "Server error" : "የአገልግሎት ስህተት" });
    }

    setLoading(false);
  };

  return (
    <div className="p-4">
      <div className={`w-auto p-6 ${theme === "light" ? "bg-gray-50" : "bg-gray-700"} shadow rounded`}>
        <MessageBox message={message} />
        <form onSubmit={handleSubmit} className="space-y-4 md:h-[300px] overflow-auto">
          <UserDropdown users={users} selectedUser={selectedUser} setSelectedUser={setSelectedUser} open={open} setOpen={setOpen} theme={theme} lang={lang} />

          <RoleCheckboxGroup
            menuItems={menuItems}
            selectedRoles={selectedRoles}
            handleRoleChange={handleRoleChange}
            handleSelectAll={handleSelectAll}
            lang={lang}
          />

          <div className="flex flex-col lg:flex-row justify-center items-center gap-2">
            <input
              type="text"
              placeholder={lang === "en" ? "Role Name" : "የድርሻ ስም"}
              value={role_name}
              onChange={(e) => setRoleName(e.target.value)}
              className="w-full p-2 border rounded"
            />
            <input
              type="text"
              placeholder={lang === "en" ? "Description (optional)" : "ገለፃ (በምርጫ)"}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 border rounded"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-[#5376f6] text-white p-2 rounded hover:bg-[#5376f6d7]"
          >
            {loading
              ? lang === "en"
                ? "Assigning..."
                : "በምደባ ላይ..."
              : lang === "en"
                ? "Assign Role(s)"
                : "ድርሻ ይመድቡ"}
          </button>
        </form>
      </div>
    </div>
  );
}