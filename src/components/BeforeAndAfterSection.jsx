import BeforeAfterSlider from "./BeforeAfterSlider";
import firstimg from "../assets/img/childbefore.jpg";
import secondimg from "../assets/img/childafter.jpg";
import thirdimg from "../assets/img/c_before.png";
import fourthimg from "../assets/img/c_after.png";
import fifthimg from "../assets/img/diseasebefore.jpg";
import sixthimg from "../assets/img/diseaseafter.jpg";
const BeforeAndAfterSection = () => {
    return (
        <div id="howitwork" className=" flex flex-col lg:flex-row justify-between items-center lg:px-32 px-5 py-24 lg:pt-16 gap-5 bg-[url('assets/img/xraybackground.jpg')]   ">
      <div className=" w-full flex justify-between space-y-4">
        <div>
        <h1 className=" text-4xl font-semibold text-center lg:text-start mb-5">
        How it work
        </h1>
        <p className=" text-justify lg:text-start mb-10" >
          Welcome to our website! We specialize in using advanced segmentation
          and detection models for dental enumeration and diagnosis. Our
          cutting-edge technology allows us to accurately identify and analyze
          dental conditions, providing precise and efficient solutions for
          dental care. With a focus on innovation and excellence, we aim to
          revolutionize the field of dentistry, ensuring optimal oral health for
          all.
        </p>
        <div className="justify-between flex ">
        <BeforeAfterSlider 
                    beforeImage={firstimg}
                    afterImage={secondimg}
                />
        <BeforeAfterSlider 
                    beforeImage={thirdimg}
                    afterImage={fourthimg}
                /> 
                 <BeforeAfterSlider
                     beforeImage={fifthimg}
                     afterImage={sixthimg}
                />
        </div>
        </div>
        
          
            
        </div>
        </div>
    );
};

export default BeforeAndAfterSection;

