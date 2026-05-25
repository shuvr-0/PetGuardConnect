import React from 'react';
import useAuthStore from '../store/useAuthStore';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Award, ShieldCheck } from 'lucide-react';

const VolunteerCredentials = () => {
  const { user } = useAuthStore();

  const downloadCertificate = () => {
    const input = document.getElementById('certificate-node');
    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('volunteer-certificate.pdf');
    });
  };

  if (!user?.certification?.isApproved) {
    return (
      <div className="p-8 text-center text-gray-500 mt-20">
        <h2 className="text-2xl font-semibold mb-2">Certification Pending</h2>
        <p>Your volunteer application is currently under review by the Government Body.</p>
      </div>
    );
  }

  return (
    <div className="p-8 min-h-screen bg-gray-50 flex flex-col items-center">
      <div className="mb-6 w-full max-w-4xl flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Your Credentials</h1>
        <button 
          onClick={downloadCertificate}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded shadow transition"
        >
          Download PDF
        </button>
      </div>

      <div 
        id="certificate-node" 
        className="w-full max-w-4xl bg-white border-[16px] border-blue-900 p-12 text-center shadow-2xl relative"
        style={{ aspectRatio: '1.414' }}
      >
        <div className="border-4 border-double border-gray-300 p-12 h-full flex flex-col justify-center relative">
          <ShieldCheck className="absolute top-8 left-8 text-blue-900 opacity-20 w-32 h-32" />
          <Award className="absolute bottom-8 right-8 text-yellow-500 opacity-20 w-32 h-32" />
          
          <h1 className="text-5xl font-serif font-bold text-blue-900 mb-4 uppercase tracking-widest">Certificate of Rescue</h1>
          <h2 className="text-xl text-gray-600 uppercase tracking-widest mb-12">Official Volunteer Credentials</h2>
          
          <p className="text-lg text-gray-700 italic mb-4">This is to certify that</p>
          <h3 className="text-4xl font-bold text-gray-800 border-b-2 border-gray-400 inline-block px-12 pb-2 mb-8">
            {user.name}
          </h3>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto mb-12 leading-relaxed">
            has been officially approved and recognized as a certified rapid response volunteer for the PetGuard Connect network.
          </p>

          <div className="flex justify-between items-end mt-auto pt-8">
            <div className="text-left">
              <p className="text-sm font-bold text-gray-500 uppercase">Certificate ID</p>
              <p className="font-mono text-lg text-gray-800">{user.certification.certificateId}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-500 uppercase">Approval Date</p>
              <p className="font-mono text-lg text-gray-800">
                {new Date(user.certification.approvalDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolunteerCredentials;
