"use client";

type MenuItem = {
  id: string;
  label: string;
};

type RoleCheckboxGroupProps = {
  menuItems: MenuItem[];
  selectedRoles: string[];
  handleRoleChange: (id: string) => void;
  handleSelectAll: (ids: string[]) => void;
  lang: "en" | "am";
};

export default function RoleCheckboxGroup({
  menuItems,
  selectedRoles,
  handleRoleChange,
  handleSelectAll,
  lang,
}: RoleCheckboxGroupProps) {
  // Extra roles
  const extraRoles = [
    { id: "5", label: lang === "en" ? "Assign Role" : "ሃላፊነት ይመድቡ" },
  ];

  // All IDs (menu + extra roles)
  const allIds = [
    ...menuItems.map((item) => item.id),
    ...extraRoles.map((r) => r.id),
  ];

  const isAllSelected = allIds.every((id) => selectedRoles.includes(id));

  const toggleSelectAll = (checked: boolean) => {
    handleSelectAll(checked ? allIds : []);
  };

  return (
    <div className="border rounded p-3">
      <p className="font-semibold mb-2">
        {lang === "en" ? "Select Roles / Menus" : "ድርሻዎችን ይምረጡ"}
      </p>

      {/* Select All */}
      <label className="flex items-center gap-2 mb-2 cursor-pointer font-semibold">
        <input
          type="checkbox"
          checked={isAllSelected}
          onChange={(e) => toggleSelectAll(e.target.checked)}
        />
        <span>{lang === "en" ? "Select All" : "ሁሉንም ምረጡ"}</span>
      </label>

      <div className="grid sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-64 overflow-y-auto">
        {/* Menu Items */}
        {menuItems.map((item) => (
          <label
            key={item.id}
            className="flex items-center gap-2 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedRoles.includes(item.id)}
              onChange={() => handleRoleChange(item.id)}
            />
            <span>{item.label}</span>
          </label>
        ))}

        {/* Extra Roles */}
        {extraRoles.map((role) => (
          <label
            key={role.id}
            className="flex items-center gap-2 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedRoles.includes(role.id)}
              onChange={() => handleRoleChange(role.id)}
            />
            <span>{role.label}</span>
          </label>
        ))}
      </div>

      {selectedRoles.length > 0 && (
        <div className="text-sm text-gray-600 dark:text-gray-300 mt-2">
          Selected IDs: {selectedRoles.sort().join(", ")}
        </div>
      )}
    </div>
  );
}
