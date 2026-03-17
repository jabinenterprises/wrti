// import React from "react";

const Footer = () => {
  return (
    <div className="relative text-base py-7 text-center bg-green-400/20">
      <div className="">
        <div className="container">
          <h3 className="relative font-medium text-2xl p-0 mb-5">
            Wildlife Research & Training Institute
          </h3>
          <p className="text-base italic p-0 mb-5">
            Visit our park and have a digital tour experience at your own
            conveneince
          </p>
        </div>
        <div className="container flex flex-col items-center">
          <div className="pt-5 border-t border-solid border-black/90 w-full">
            <span className="">Copyright © 2025</span>{" "}
            <strong className="">WRTI</strong>.{" "}
            <span className="">All Rights Reserved</span>
          </div>
          <div className="flex gap-6 mt-5">
            <a href="" className="hover:text-white transition-smooth">
              Privacy Policy
            </a>
            <a href="" className="hover:text-white transition-smooth">
              Terms of Service
            </a>
            <a href="" className="hover:text-white transition-smooth">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
