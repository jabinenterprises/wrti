// import React from "react";

const About = () => {
  return (
    <div className="w-full h-full mb-20">
      <div className="pb-0 lg:pb-0 bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
        <div className="container py-12">
          <div className="flex flex-col lg:flex-row items-center gap-y-4 lg:gap-y-0 lg:gap-x-4">
            <div className="w-full lg:w-1/2 order-2 lg:order-1">
              <div className="">
                <h2 className="text-3xl font-bold mb-3">
                  Lorem ipsum dolor sit amet.
                </h2>
                <p className="text-lg font-normal text-black/80 mb-4">
                  Lorem ipsum dolor, sit amet consectetur adipisicing elit.
                  Eaque mollitia inventore ipsa nam laudantium deserunt dolorum
                  libero tenetur fugiat delectus.
                </p>
              </div>
            </div>
            <div className="w-full lg:w-1/2 order-1 lg:order-2">
              <div className="relative h-[400px] lg:h-[500px] mt-8 lg:mt-0">
                <div className="absolute top-0 right-0 w-[80%] h-[65%] lg:w-[75%] lg:h-[60%] rounded-xl overflow-hidden frst-img">
                  <img
                    src="/trees.jpeg"
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute bottom-0 left-0 w-[65%] h-[45%] lg:w-[60%] lg:h-[50%] rounded-xl overflow-hidden z-[2] secndry">
                  <img
                    src="/trees1.jpeg"
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute top-2/4 right-[5%] lg:right-[10%] -translate-y-2/4 z-[3] badge">
                  <div className="bg-green-700 text-white p-6 rounded-[50%] w-[80px] h-[80px] lg:w-[100px] lg:h-[100px] flex flex-col items-center justify-center text-center badge-content">
                    <span className="text-xl lg:text-2xl font-bold m-0">
                      WRTI
                    </span>
                    <span className="text-[0.6rem] lg:text-xs mt-1">
                      Welcomes you!
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
