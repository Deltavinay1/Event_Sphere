type Props = {
  className?: string;
  [key: string]: any;
};

export default function Input({ className = "", ...props }: Props) {
  return (
    <input
      className={`w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      {...props}
    />
  );
}
