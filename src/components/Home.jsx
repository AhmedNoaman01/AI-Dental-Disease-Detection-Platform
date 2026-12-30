import Button from "../layouts/Button";

const Home = () => {
  return (
    <div id="home" className=" min-h-screen flex flex-col justify-center lg:px-32 px-5 text-black bg-[url('assets/img/hometwo.png')] bg-no-repeat bg-cover opacity-90">
      <div className=" w-full lg:w-4/5 space-y-20 mt-10">
        <h1 className="text-5xl font-bold leading-tight">
          Empowering healthier smiles with advanced dental segmentation and
          detection.
        </h1>
        {/* <p className="text-[#36ae9a]">
          AI dental on websites revolutionizes patient care by providing
          intelligent solutions for diagnostics, treatment planning, and
          personalized oral health management. With advanced technologies,
          websites powered by AI dental enhance the patient experience, ensuring
          precision, efficiency, and a proactive approach to oral healthcare.
        </p> */}
        <a href="Services">
        <Button title="See Services "  
        />
        </a>

        
      </div>
    </div>
  );
};

export default Home;
