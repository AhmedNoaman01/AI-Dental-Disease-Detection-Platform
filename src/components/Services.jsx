import { RiMicroscopeLine } from "react-icons/ri";
import ServiceCard from "../layouts/ServiceCard";
import { MdOutlineChildCare } from "react-icons/md";

const Services = () => {
  const icon1 = (
    <MdOutlineChildCare size={35} className=" text-backgroundColor" />
  );
  const icon2 = (
    <RiMicroscopeLine size={35} className=" text-backgroundColor" />
  );

  return (
    <div id="services" className=" min-h-screen flex flex-col justify-center   ">
      <div >
        <div>
          <h1 className=" text-4xl font-semibold text-center ">
            Our Services
          </h1>
          <p className=" mt-2 text-center lg:text-start"></p>
        </div>
      </div>
      <div className=" flex flex-col lg:flex-row gap-5 pt-14 justify-center">
        <ServiceCard
          icon={icon1}
          title="Children"
          description="At Children's Services, we offer the ability to upload x-ray masks,
        which are then used for segmentation to detect teeth problems. This
        process helps in identifying and diagnosing dental issues accurately and
        efficiently"
        />
        <ServiceCard
          icon={icon2}
          title="Adults"
          description="At Adult's Services, we use technology to analyze x-ray masks. We can
        identify specific teeth and detect potential diseases, providing
        thorough diagnoses."
        />
      </div>
    </div>
  );
};

export default Services;
