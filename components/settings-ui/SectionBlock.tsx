export default function SectionBlock({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      <p className="text-sm mb-3 text-gray-500 dark:text-gray-300">
        {desc}
      </p>
      {children}
    </div>
  );
}