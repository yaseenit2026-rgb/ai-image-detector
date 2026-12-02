from flask import Flask, render_template, request, jsonify
import os
import time
from werkzeug.utils import secure_filename
import traceback

# ==========================================
# 1. ZAROORI IMPORTS
# ==========================================
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input 
import numpy as np
from flask_mail import Mail, Message # Email ke liye

app = Flask(__name__)

# ==========================================
# 2. EMAIL CONFIGURATION
# ==========================================
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = os.environ.get('MAIL_USERNAME', '')
app.config['MAIL_PASSWORD'] = os.environ.get('MAIL_PASSWORD', '')

mail = Mail(app)

# ==========================================
# 3. FOLDERS AUR MODEL CONFIG
# ==========================================
UPLOAD_FOLDER = 'static/uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

MODEL_PATH = 'ai_image_detector_model.h5'
print("Model load ho raha hai...")
try:
    model = load_model(MODEL_PATH)
    print("✅ Model successfully load ho gaya!")
except Exception as e:
    print(f"❌ Model load nahi hua: {e}")
    model = None

# ==========================================
# 4. ROUTES
# ==========================================
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/how-it-works')
@app.route('/how')
def how_it_works():
    return render_template('how_it_works.html')

@app.route('/contact')
def contact():
    return render_template('contact.html')

# ==========================================
# 5. EMAIL BHEJNE KA ROUTE
# ==========================================
@app.route('/send-email', methods=['POST'])
def send_email():
    name = request.form.get('name')
    user_email = request.form.get('email')
    message_text = request.form.get('message')

    try:
        msg = Message(
            subject=f"New Message from {name}",
            sender=app.config['MAIL_USERNAME'],
            recipients=[os.environ.get('MAIL_TO', app.config['MAIL_USERNAME'])], 
            reply_to=user_email 
        )
        msg.body = f"Name: {name}\nEmail: {user_email}\n\nMessage:\n{message_text}"

        mail.send(msg)
        return jsonify({'success': 'Message sent successfully!'})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==========================================
# 6. IMAGE ANALYSIS ROUTE (UPDATED LOGIC)
# ==========================================
@app.route('/analyze', methods=['POST'])
def analyze():
    if 'image' not in request.files:
        return jsonify({'error': 'No image uploaded'}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No image selected'}), 400

    if file:
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        start_time = time.time()

        try:
            if model is None:
                return jsonify({'error': 'Model server par load nahi hai.'}), 500

            # Image Processing
            img = image.load_img(filepath, target_size=(224, 224))
            img_array = image.img_to_array(img)
            img_array = np.expand_dims(img_array, axis=0) 
            img_array = preprocess_input(img_array) 

            # Prediction
            prediction = float(model.predict(img_array, verbose=0)[0][0])
            
            # AAPKI FRIEND KA LOGIC (FINAL FIX)
            # Model ne training ke dauran AI ko 0 aur Real ko 1 maana hai
            if prediction < 0.5:
                is_ai = True
                confidence = float((1 - prediction) * 100)
            else:
                is_ai = False
                confidence = float(prediction * 100)
            
            analysis_time = round(time.time() - start_time, 2)
            try:
                os.remove(filepath)
            except OSError:
                pass

            return jsonify({
                'is_ai': is_ai,
                'is_uncertain': False, # Filhaal hum isko false rakh rahe hain
                'confidence': round(confidence, 2), 
                'analysis_time': f"{analysis_time}s"
            })

        except Exception as e:
            print(f"Error aaya: {e}") 
            return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 7860)))