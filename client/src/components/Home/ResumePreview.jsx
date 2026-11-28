import React from 'react';
import ClassicTemplate from '../../assets/templates/ClassicTemplate'
import MinimalImageTemplate from '../../assets/templates/MinimalImageTemplate'
import MinimalTemplate from '../../assets/templates/MinimalTemplate'
import ModernTemplate from '../../assets/templates/ModernTemplate'


const ResumePreview = ({data,template,accentColor,classes=""}) => {
    const renderTemplate=()=>{
        switch(template)
            {
              case "modern":
                 return <ModernTemplate data={data} accentColor={accentColor}/>
            case "classic":
                    return <ClassicTemplate data={data} accentColor={accentColor}/>
            case "minimal":
                    return <MinimalTemplate data={data} accentColor={accentColor}/>
            case "minimal-image":
                    return <MinimalImageTemplate data={data} accentColor={accentColor}/>

             default:
               return <ClassicTemplate data={data} accentColor={accentColor}/> 

            }
    }
  return (
    <div className="w-full bg-gray-100 ">
       <div
      id="resume-preview-sheet"
     className={`w-[794px] min-h-[1123px] bg-white text-gray-900 ${classes}`}
    >
      {renderTemplate()}
    </div>
        <style jsx>{`
            @page{
              size:letter;
              margin:0;
            }
            @media print{
              html,body{
                width:8.5in;
                height:11in;
                overflow:hidden;
              }
              body*{
                visibility:hidden;}
              #resume-preview,#resume-preview *{
                visibility:visible;
              }
              #resume-preview{
                position:absolute;
                left:0;
                top:0;    
                width:100%;
                height:auto;
                margin:0;
                padding:0;
                box-shadow:none !important;
                border:none !important;
              }
            }
        `}
        </style>
    </div>
  );
}

export default ResumePreview;
