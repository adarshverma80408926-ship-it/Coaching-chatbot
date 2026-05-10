"""
Coaching Institute Chatbot - Response Templates
All predefined responses for various intents
"""

# ─────────────────────────────────────────────
# MAIN RESPONSE DICTIONARY
# ─────────────────────────────────────────────
RESPONSES = {

    'greeting': """👋 Hello! Welcome to **Bright Future Coaching Institute**!

I'm your virtual assistant. I can help you with:
• 📚 Course information (NEET, JEE, Boards)
• 💰 Fee structure & scholarships
• ⏰ Batch timings & schedules
• 📝 Admission process
• 📞 Contact details

What would you like to know today?""",

    'about': """🏫 **About Bright Future Coaching Institute**

We are a premier coaching institute established in **2010**, dedicated to helping students achieve their academic dreams.

✅ **15+ years** of excellence in education
✅ **10,000+** successful students
✅ **95%** selection rate in NEET & JEE
✅ **Expert faculty** with IIT/AIIMS background
✅ **State-of-the-art** infrastructure

Our mission is to provide quality education that transforms students into confident professionals. We offer personalized attention, rigorous practice, and a supportive learning environment.

📍 Located in the heart of the city with easy accessibility.""",

    'courses': """📚 **Our Courses**

We offer comprehensive coaching for:

🔬 **NEET (Medical)**
• Complete Biology, Physics & Chemistry
• 2-year & 1-year programs available
• Crash courses for repeaters

⚙️ **JEE (Engineering)**
• JEE Main + Advanced preparation
• Mathematics, Physics & Chemistry
• Foundation courses for Class 9 & 10

📖 **Board Exams (Class 11 & 12)**
• CBSE & State Board
• All science stream subjects
• Regular + Weekend batches

🎯 **Foundation Courses (Class 8-10)**
• Early preparation for competitive exams
• Olympiad training
• Scholarship exam preparation

Would you like details about any specific course?""",

    'fees': """💰 **Fee Structure 2024-25**

| Course | Duration | Fee |
|--------|----------|-----|
| NEET (2-year) | 24 months | ₹85,000/year |
| NEET (1-year) | 12 months | ₹75,000 |
| JEE Main+Adv (2-year) | 24 months | ₹90,000/year |
| JEE Main (1-year) | 12 months | ₹70,000 |
| Board (Class 12) | 10 months | ₹45,000 |
| Foundation (8-10) | 12 months | ₹35,000 |

🎁 **Scholarships Available:**
• Merit scholarship up to **50% fee waiver**
• Sibling discount: **10% off**
• Early bird discount: **₹5,000 off** (before June 30)

💳 **Payment Options:**
• One-time payment (5% discount)
• Semester-wise (2 installments)
• Monthly EMI available

📞 Call us for exact fee details and scholarship eligibility!""",

    'timing': """⏰ **Batch Timings & Schedule**

**Morning Batches:**
🌅 Batch A: 6:00 AM – 8:00 AM
🌅 Batch B: 8:00 AM – 10:00 AM

**Afternoon Batches:**
☀️ Batch C: 12:00 PM – 2:00 PM
☀️ Batch D: 2:00 PM – 4:00 PM

**Evening Batches:**
🌆 Batch E: 4:00 PM – 6:00 PM
🌆 Batch F: 6:00 PM – 8:00 PM

**Weekend Special Batches:**
📅 Saturday & Sunday: 9:00 AM – 1:00 PM

**Online Batches:**
💻 Live classes: Flexible timings
💻 Recorded lectures: 24/7 access

📝 **Note:** New batches start every month. Limited seats available!
Contact us to reserve your seat today.""",

    'admission': """📝 **Admission Process**

Getting admitted is simple and straightforward:

**Step 1: Inquiry**
📞 Call us or fill the online form

**Step 2: Counseling Session**
👨‍🏫 Free 30-minute counseling with our academic advisor

**Step 3: Entrance Test** *(Optional)*
📋 Take our diagnostic test to assess your level
🎁 Score well to get scholarship!

**Step 4: Document Submission**
📄 Required documents:
• Last year's marksheet
• Aadhar card / ID proof
• Passport size photos (4)
• Transfer certificate (if applicable)

**Step 5: Fee Payment & Enrollment**
💳 Pay fees and get your student ID

**📅 Admission Open:** Year-round
**🎯 Next Batch Starts:** 1st of every month

Would you like to schedule a free counseling session?""",

    'contact': """📞 **Contact Us**

**Bright Future Coaching Institute**

📍 **Address:**
123, Education Hub, Near City Mall,
Sector 15, New Delhi – 110001

📱 **Phone / WhatsApp:**
+91 98765 43210
+91 87654 32109

📧 **Email:**
info@brightfuture.edu.in
admissions@brightfuture.edu.in

🌐 **Website:**
www.brightfuture.edu.in

⏰ **Office Hours:**
Monday – Saturday: 9:00 AM – 7:00 PM
Sunday: 10:00 AM – 2:00 PM

📲 **Social Media:**
• Instagram: @brightfuturecoaching
• Facebook: /BrightFutureCoaching
• YouTube: Bright Future Coaching

We're here to help! Don't hesitate to reach out. 😊""",

    'faculty': """👨‍🏫 **Our Expert Faculty**

We have a team of **50+ highly qualified** educators:

🔬 **Biology Department**
• Dr. Priya Sharma – AIIMS Delhi (15 yrs exp.)
• Dr. Rajesh Kumar – PhD Botany (12 yrs exp.)

⚗️ **Chemistry Department**
• Prof. Anita Singh – IIT Bombay Alumni (10 yrs exp.)
• Mr. Vikram Patel – MSc Chemistry, Gold Medalist

📐 **Mathematics Department**
• Prof. Suresh Nair – IIT Madras Alumni (18 yrs exp.)
• Ms. Kavita Joshi – JEE Advanced AIR 45 (2008)

⚡ **Physics Department**
• Dr. Amit Verma – PhD Physics, IISc (14 yrs exp.)
• Mr. Rohit Gupta – IIT Delhi Alumni (8 yrs exp.)

🌟 **All our faculty members:**
✅ Have cleared top competitive exams themselves
✅ Undergo regular training & development
✅ Available for doubt sessions 6 days a week""",

    'results': """🏆 **Our Achievements & Results**

**NEET 2024 Results:**
🥇 AIR 23 – Arjun Mehta (Score: 710/720)
🥈 AIR 156 – Priya Sharma (Score: 695/720)
✅ **847 students** qualified NEET 2024
✅ **92%** selection rate

**JEE 2024 Results:**
🥇 AIR 89 – Rahul Gupta (JEE Advanced)
🥈 AIR 234 – Sneha Patel (JEE Advanced)
✅ **623 students** qualified JEE Main
✅ **89%** selection rate

**Board Results 2024:**
📊 **98.5%** students scored above 85%
🌟 **15 students** scored 100% in Mathematics
🌟 **8 students** scored 100% in Physics

**Overall Track Record:**
• 10,000+ successful students since 2010
• 500+ IIT selections
• 1,200+ MBBS admissions
• 50+ students in IIT Bombay/Delhi/Madras

We're proud of every student's success! 🎉""",

    'facilities': """🏫 **World-Class Facilities**

**Academic Resources:**
📚 Well-stocked library with 5,000+ books
💻 Digital learning lab with 100 computers
📹 Recorded lecture access (24/7)
📝 Weekly test series & mock exams
📊 Performance tracking dashboard

**Classroom Infrastructure:**
🏛️ AC classrooms with smart boards
🎙️ Audio-visual learning aids
📡 Live online class facility
🔬 Fully equipped science labs

**Student Support:**
🤝 Personal mentorship program
❓ Daily doubt clearing sessions
📱 WhatsApp doubt support group
🧠 Psychological counseling available

**Additional Amenities:**
🍽️ Canteen with healthy food options
🚌 Transport facility available
🏠 Hostel facility (boys & girls)
🔒 CCTV monitored campus
🅿️ Ample parking space

**Online Learning:**
💻 Hybrid learning model
📱 Mobile app for learning on-the-go
🎥 1000+ video lectures
📄 Digital study material""",

    'thanks': """😊 You're welcome! I'm glad I could help.

Is there anything else you'd like to know about **Bright Future Coaching Institute**?

Feel free to ask about:
• 📚 Courses & curriculum
• 💰 Fees & scholarships
• ⏰ Batch timings
• 📝 Admission process
• 📞 Contact details

We're here to help you achieve your dreams! 🌟""",

    'bye': """👋 **Goodbye! Best of luck with your studies!**

Thank you for visiting **Bright Future Coaching Institute**.

Remember:
🌟 *"Success is not final, failure is not fatal: it is the courage to continue that counts."*

📞 Feel free to reach us anytime:
**+91 98765 43210**

We hope to see you soon! 🎓""",

    'lead': """📋 **Let's Get You Connected!**

I'd love to have our counselor reach out to you personally.

Please share your details using the **"Get a Callback"** button below, or you can directly call us at:

📞 **+91 98765 43210**
📧 **info@brightfuture.edu.in**

Our team will contact you within **2 hours** during office hours! 😊""",
}

# ─────────────────────────────────────────────
# QUICK REPLY BUTTONS
# ─────────────────────────────────────────────
QUICK_REPLIES = [
    {"label": "📚 Courses", "value": "Tell me about your courses"},
    {"label": "💰 Fees", "value": "What are the fees?"},
    {"label": "⏰ Timings", "value": "What are the batch timings?"},
    {"label": "📝 Admission", "value": "How to take admission?"},
    {"label": "📞 Contact", "value": "How can I contact you?"},
    {"label": "🏆 Results", "value": "Show me your results"},
    {"label": "👨‍🏫 Faculty", "value": "Tell me about faculty"},
    {"label": "🏫 Facilities", "value": "What facilities do you offer?"},
]

# ─────────────────────────────────────────────
# FALLBACK RESPONSES (for unknown queries)
# ─────────────────────────────────────────────
FALLBACK_RESPONSES = [
    """🤔 I'm not sure I understood that completely. 

I can help you with:
• 📚 **Courses** – NEET, JEE, Boards
• 💰 **Fees** – Fee structure & scholarships
• ⏰ **Timings** – Batch schedules
• 📝 **Admission** – How to join
• 📞 **Contact** – Reach us

Could you rephrase your question, or click one of the quick reply buttons below?""",

    """😊 That's an interesting question! For detailed information, I'd recommend speaking with our counselor directly.

📞 **Call us:** +91 98765 43210
📧 **Email:** info@brightfuture.edu.in

Or use the quick reply buttons below to explore common topics!""",

    """🔍 I didn't quite catch that. Let me connect you with the right information.

Try asking about:
• "What courses do you offer?"
• "What are the fees for NEET?"
• "How do I take admission?"
• "What are the batch timings?"

Or click the quick reply buttons for instant answers! 👇""",
]
