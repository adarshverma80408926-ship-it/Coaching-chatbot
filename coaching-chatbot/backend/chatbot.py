"""
Coaching Institute Chatbot - Core Logic
Handles intent detection and response generation
"""

import re
from responses import RESPONSES, QUICK_REPLIES, FALLBACK_RESPONSES
import random


class ChatBot:
    """
    Main chatbot class that handles:
    - Intent detection from user messages
    - Response generation
    - Lead collection flow management
    """

    def __init__(self):
        self.responses = RESPONSES
        self.quick_replies = QUICK_REPLIES
        self.fallback_responses = FALLBACK_RESPONSES

        # Intent keyword mapping
        self.intent_keywords = {
            'fees': ['fee', 'fees', 'cost', 'price', 'pricing', 'charge', 'charges',
                     'how much', 'payment', 'pay', 'amount', 'tuition', 'scholarship'],
            'courses': ['course', 'courses', 'class', 'classes', 'subject', 'subjects',
                        'neet', 'jee', 'board', 'boards', 'program', 'programs',
                        'study', 'learn', 'what do you teach', 'offer'],
            'timing': ['time', 'timing', 'timings', 'schedule', 'batch', 'batches',
                       'hours', 'when', 'duration', 'shift', 'morning', 'evening',
                       'weekend', 'weekday', 'timetable'],
            'admission': ['admission', 'admit', 'enroll', 'enrollment', 'join',
                          'register', 'registration', 'apply', 'application',
                          'how to join', 'start', 'begin', 'eligibility'],
            'contact': ['contact', 'phone', 'call', 'email', 'address', 'location',
                        'where', 'reach', 'visit', 'office', 'number', 'whatsapp'],
            'faculty': ['teacher', 'teachers', 'faculty', 'faculties', 'professor',
                        'professors', 'staff', 'instructor', 'instructors', 'mentor',
                        'who teaches', 'expert'],
            'results': ['result', 'results', 'success', 'rank', 'ranks', 'topper',
                        'toppers', 'achievement', 'achievements', 'score', 'performance',
                        'past results', 'previous'],
            'facilities': ['facility', 'facilities', 'lab', 'library', 'hostel',
                           'transport', 'online', 'offline', 'doubt', 'test series',
                           'mock test', 'study material', 'notes'],
            'greeting': ['hi', 'hello', 'hey', 'good morning', 'good afternoon',
                         'good evening', 'howdy', 'greetings', 'namaste', 'hii', 'helo'],
            'thanks': ['thank', 'thanks', 'thank you', 'thankyou', 'thx', 'ty',
                       'appreciate', 'grateful'],
            'bye': ['bye', 'goodbye', 'see you', 'later', 'take care', 'cya', 'exit', 'quit'],
            'about': ['about', 'who are you', 'what is', 'tell me about', 'institute',
                      'coaching', 'academy', 'established', 'founded', 'history'],
            'lead': ['interested', 'want to join', 'want to enroll', 'call me',
                     'contact me', 'get in touch', 'reach me', 'my number', 'my name'],
        }

    def detect_intent(self, message: str) -> str:
        """
        Detect the intent of the user message using keyword matching.
        Returns the intent string.
        """
        message_lower = message.lower().strip()

        # Check each intent's keywords
        intent_scores = {}
        for intent, keywords in self.intent_keywords.items():
            score = 0
            for keyword in keywords:
                if keyword in message_lower:
                    # Longer keyword matches get higher score
                    score += len(keyword.split())
            if score > 0:
                intent_scores[intent] = score

        if not intent_scores:
            return 'unknown'

        # Return intent with highest score
        return max(intent_scores, key=intent_scores.get)

    def get_response(self, message: str) -> tuple:
        """
        Get bot response for a given user message.
        Returns (response_text, response_type)
        """
        intent = self.detect_intent(message)

        if intent in self.responses:
            response = self.responses[intent]
            return response, intent
        else:
            # Fallback response for unknown queries
            fallback = random.choice(self.fallback_responses)
            return fallback, 'unknown'

    def get_quick_replies(self) -> list:
        """Return list of quick reply buttons"""
        return self.quick_replies
