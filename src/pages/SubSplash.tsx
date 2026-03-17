import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

const SubSplash = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <div className="relative min-w-full min-h-full">
        <div className="flex flex-col items-center">
          <div className="w-full h-1/2 flex items-center justify-center my-10">
            <img src="/plant3.png" alt="" className="w-80 h-auto" />
          </div>
          <div className="text-center w-4/5 h-1/2">
            <h3 className="font-bold text-2xl mb-3">
              The perfect digital park experience is here!
            </h3>
            <p className="font-normal text-muted-foreground">
              Discover convinience with our digitized park experience. Your
              journey begins here.
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-2 w-full mt-4">
              <Button
                className="w-full text-center font-semibold rounded-[25px] bg-green-500 focus:bg-green-400"
                onClick={() => navigate("/map")}
              >
                Go To Map
              </Button>
              <Button
                className="w-full text-center font-semibold rounded-[25px] bg-black focus:bg-gray-700"
                onClick={() => navigate("/trees")}
              >
                Access Trees
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubSplash;
