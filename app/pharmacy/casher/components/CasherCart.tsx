"use client";
import { useGlobalState } from "@/app/globalContext/GlobalState";

export default function CasherCart() {
  const { status, casherCart, setCasherCart } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const grandTotal = casherCart.reduce((sum, item) => sum + item.total, 0);

  const removeItem = (index: number) => {
    setCasherCart((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div
      className={` ${theme === "light" ? "bg-white" : "bg-gray-600"} p-4 rounded-xl shadow space-y-4 col-span-2`}
    >
      <h2 className="text-xl font-semibold">
        {" "}
        {lang === "en" ? "Dispensary Items" : "የመዳኒት ቤት እቃዎች"}
      </h2>

      <table className="w-full text-sm border">
        <thead
          className={` ${theme === "light" ? "bg-gray-100" : "bg-gray-500"}`}
        >
          <tr>
            <th className="border p-2"> {lang === "en" ? "Item" : "እቃዎች"}</th>
            <th className="border p-2">{lang === "en" ? "Batch" : "ባች"}</th>
            <th className="border p-2"> {lang === "en" ? "Qty" : "ብዛት"}</th>
            <th className="border p-2">
              {" "}
              {lang === "en" ? "Unite Price" : "ነጠላ ዋጋ"}
            </th>
            <th className="border p-2">
              {" "}
              {lang === "en" ? "Total Unite Price" : "አጠቃላይ ነጠላ ዋጋ"}
            </th>
            <th className="border p-2">{lang === "en" ? "Action" : "እርምጃ"}</th>
          </tr>
        </thead>
        <tbody>
          {casherCart.map((item, i) => (
            <tr key={i} className="text-center">
              <td className="border p-2 flex justify-start ">
                <div className="text-start">
                  <p className=" font-semibold text-lg">{item.name}</p>
                  <div className="">
                    <span className="font-medium text-md">
                      {item.tradeName}
                    </span>{" "}
                    | {item.type} {item.form} {item.specification}
                  </div>{" "}
                </div>
              </td>
              <td className="border p-2">{item.batch_number}</td>
              <td className="border p-2">{item.qty}</td>
              <td className="border p-2">
                {Number(item.total / item.qty).toLocaleString("en-US")} {lang === "en" ? "ETB" : "ብር"}
              </td>
              <td className="border p-2">
                {Number(item.total).toLocaleString("en-US")} {lang === "en" ? "ETB" : "ብር"}
              </td>
              <td
                className={`border p-2 cursor-pointer ${lang === "en" ? "bg-gray-300 hover:bg-gray-200" : "bg-gray-400 hover:bg-gray-300"}`}
                onClick={() => removeItem(i)}
              >
                <p className=" cursor-pointer text-red-600 font-bold">✕</p>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-right font-bold text-lg">
        {lang === "en" ? "Total:" : "አጠቃላይ:"} {Number(grandTotal).toLocaleString("en-US")}{" "}
        {lang === "en" ? "ETB" : "ብር"}
      </div>
    </div>
  );
}
