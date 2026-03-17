// import React from "react";
import type { Element } from "@/types/types";

const Hero = ({ colorDeep, mainText, subText, bgImg }: Element) => {
  return (
    <div
      className={`flex lg:flex-row lg:items-center relative z-10 overflow-hidden md:px-16`}
    >
      <div className="flex flex-col gap-4 lg:w-1/2 justify-center lg:items-center lg:text-left md:mb-0">
        <h2 className="md:text-5xl lg:mx-0 font-bold leading-tight text-blue-950">
          We're about <span style={{ color: `${colorDeep}` }}>{mainText}!</span>
        </h2>
        <p className="leading-normal md:text-2xl text-blue-950">{subText}</p>
      </div>
      <div className="lg:w-3/5 lg:mt-6 relative">
        <img
          src={bgImg}
          alt={bgImg}
          loading="eager"
          className="w-3/5 mx-auto"
          width="500"
          height="300"
        />
      </div>
    </div>
  );
};

export default Hero;
