type TitleBarProps = {
  theme: "light" | "dark";
  lang: string;
};

export default function TitleBar({ theme, lang }: TitleBarProps) {
  return (
    <div
      className={`fixed top-0 left-0 w-full flex justify-center z-40 pt-27 pb-4 ${
        theme === "light" ? "bg-white" : "bg-black"
      }`}
    >
      <p className="text-lg sm:text-2xl font-semibold">
        {lang === "en" ? "Assign Role to User" : "ለተጠቃሚ ድርሻ ይመድቡ"}
      </p>
    </div>
  );
}
