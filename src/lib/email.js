const doctorNames = {
  sameer: 'Dr. Sameer',
  fahmitha: 'Dr. Fahmitha',
};

const formatAppointmentTime = (date, time) => {
  const appointmentDate = date instanceof Date ? date.toISOString().split('T')[0] : String(date).slice(0, 10);
  const appointmentDateTime = `${appointmentDate}T${time}:00+05:30`;
  return new Date(appointmentDateTime).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export async function sendAppointmentConfirmation(appointmentData) {
  try {
    if (!appointmentData?.email || !process.env.BREVO_API_KEY || !process.env.EMAIL_USER) {
      return;
    }

    const { name, email, date, time, doctor, branch } = appointmentData;
    const formattedDateTime = formatAppointmentTime(date, time);
    const doctorLabel = doctorNames[doctor] || doctor;

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'MSM Dental Clinic', email: process.env.EMAIL_USER },
        to: [{ email, name }],
        subject: 'Appointment Confirmation - MSM Dental Clinic',
        htmlContent: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2456e0;">Appointment Confirmed!</h2>
            <p>Hi ${name},</p>
            <p>Your appointment has been confirmed.</p>
            <p><strong>Doctor:</strong> ${doctorLabel}</p>
            <p><strong>Date &amp; Time:</strong> ${formattedDateTime}</p>
            <p><strong>Branch:</strong> ${branch}</p>
            <p>Thank you for choosing MSM Dental Clinic.</p>
            <p>Best regards,<br>MSM Dental Clinic Team</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      console.error('Brevo email failed:', response.status);
    }
  } catch (error) {
    console.error('Appointment email failed:', error.message);
  }
}

export async function sendWhatsAppNotification(appointmentData) {
  try {
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    if (!phoneNumberId || !accessToken || phoneNumberId === 'your-phone-number-id' || accessToken === 'your-whatsapp-access-token') {
      return;
    }

    const { name, phone, date, time, branch } = appointmentData;
    const formattedDateTime = formatAppointmentTime(date, time);
    const formattedPhone = phone.startsWith('+') ? phone.replace(/\D/g, '') : `91${phone.replace(/\D/g, '')}`;
    const message = `Hello ${name},\n\nYour appointment has been confirmed at MSM Dental Clinic, ${branch}.\n\nAppointment Date & Time: ${formattedDateTime}\n\nThank you for choosing us!\n\nMSM Dental Clinic Team`;

    const response = await fetch(`https://graph.facebook.com/v18.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: formattedPhone,
        type: 'text',
        text: { preview_url: false, body: message },
      }),
    });

    if (!response.ok) {
      console.error('WhatsApp notification failed:', response.status);
    }
  } catch (error) {
    console.error('WhatsApp notification failed:', error.message);
  }
}
