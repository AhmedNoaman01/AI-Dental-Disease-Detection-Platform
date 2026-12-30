import img from "../assets/img/mac_new_irys_home.jpg";

const About = () => {
  return (
    <div id="about" className=" min-h-screen flex flex-col lg:flex-row justify-between items-center lg:px-32 px-5 pt-24 lg:pt-16 gap-5 ">
      <div className=" w-full lg:w-3/4 space-y-4">
        <h1 className=" text-4xl font-semibold text-center lg:text-start">
          About Us
        </h1>
        <p className=" text-justify lg:text-start">
          Welcome to our website! We specialize in using advanced segmentation
          and detection models for dental enumeration and diagnosis. Our
          cutting-edge technology allows us to accurately identify and analyze
          dental conditions, providing precise and efficient solutions for
          dental care. With a focus on innovation and excellence, we aim to
          revolutionize the field of dentistry, ensuring optimal oral health for
          all.
        </p>
        {/* <p className="text-justify lg:text-start">
          Lorem ipsum dolor sit amet consectetur, adipisicing elit. Tempora quia
          suscipit illum, numquam incidunt nostrum dolor officia doloremque
          cupiditate, placeat explicabo sed iure atque neque quidem ipsam!
          Dolor, minus reiciendis.
        </p>
        <p className="text-justify lg:text-start">
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Saepe, illum.
          Accusantium ab expedita veniam nobis aut, in rerum repellendus!
          Exercitationem libero recusandae corrupti accusantium reiciendis in
          placeat illo maxime ea.
        </p> */}
      </div>
      <div className=" w-full lg:w-3/4">
        <img className=" rounded-lg " src={img} alt="img " />
      </div>
    </div>
  );
};

export default About;
