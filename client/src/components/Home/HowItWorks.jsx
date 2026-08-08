import { steps } from "../../data/homeData";

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-white py-20"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">

        {/* HEADER */}

        <div className="mx-auto mb-12 max-w-2xl text-center">

          <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">
            Simple Process
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-indigo-950 sm:text-4xl">
            How It Works
          </h2>

          <p className="mt-4 text-slate-500">
            Rent your favorite products in just a few
            simple steps.
          </p>

        </div>

        {/* STEPS */}

        <div className="grid gap-10 md:grid-cols-3 lg:grid-cols-6">

          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="text-center"
              >

                {/* ICON */}

                <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-200">

                  <Icon size={25} />

                  {/* NUMBER */}

                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-pink-500 text-xs font-bold text-white">
                    {step.number}
                  </span>

                </div>

                {/* TITLE */}

                <h3 className="mt-5 text-sm font-bold text-slate-800">
                  {step.title}
                </h3>

                {/* DESCRIPTION */}

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {step.description}
                </p>

              </div>
            );
          })}

        </div>

      </div>
    </section>
  );
}