import {
  ShieldCheck,
  BadgeCheck,
  RotateCcw,
  Headphones,
} from "lucide-react";

export default function Benefits() {
  const benefits = [
    {
      icon: ShieldCheck,
      title: "Secure Payments",
      text: "100% safe & secure",
    },
    {
      icon: BadgeCheck,
      title: "Verified Products",
      text: "Quality you can trust",
    },
    {
      icon: RotateCcw,
      title: "Easy Returns",
      text: "Hassle-free experience",
    },
    {
      icon: Headphones,
      title: "24/7 Support",
      text: "We're here to help",
    },
  ];

  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {benefits.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="flex items-center gap-3"
          >
            {/* Icon */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              <Icon size={19} />
            </div>

            {/* Text */}
            <div>
              <p className="text-sm font-bold text-slate-800">
                {item.title}
              </p>

              <p className="text-xs text-slate-500">
                {item.text}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}