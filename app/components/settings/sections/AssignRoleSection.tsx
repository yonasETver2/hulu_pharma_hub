"use client";

import AssignRole from "../../user_role/page";
import CreateOfficeUser from "../../create_user/page";

export default function AssignRoleSection({
  lang,
  theme,
  isSighnUp,
  setIsSighnUp,
}: any) {
  
  return (
    <div>
      {/* Navigation button  */}
      <div className="flex justify-end mt-8 p-2 space-x-3">
        <button
          onClick={() => setIsSighnUp(true)}
          className={` cursor-pointer border ${isSighnUp && "bg-amber-400"}  ${theme === "light" ? "border-gray-600 text-black hover:bg-gray-200" : "border-gray-200 text-gray-200 hover:bg-gray-600"}  px-3 py-1 rounded-md`}
        >
          {lang === "en" ? "Sign Up" : "ይመዝገቡ"}
        </button>
        <button
          onClick={() => setIsSighnUp(false)}
          className={`cursor-pointer border ${!isSighnUp && "bg-amber-400"}    ${theme === "light" ? "border-gray-600 text-black hover:bg-gray-200" : "border-gray-200 text-gray-200 hover:bg-gray-600"}  px-3 py-1 rounded-md`}
        >
          {lang === "en" ? "Assign Role" : "ሚና ይመድቡ"}
        </button>
      </div>

      {isSighnUp ? <CreateOfficeUser /> : <AssignRole />}
    </div>
  );
}
