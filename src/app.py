from flask import Flask, render_template, jsonify
import random
import json
from pathlib import Path

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/get_words')
def get_words():
    word_file = Path(__file__).parent / 'data' / 'words.txt'
    words, freqs = [], []

    with open(word_file, 'r', encoding='utf-8') as f:
        for line in f:
            parts = line.strip().split(',')
            if len(parts) == 2:
                word = parts[0].strip()
                freq = int(parts[1].strip())
                words.append(word)
                freqs.append(freq)

    sample = random.choices(words, weights=freqs, k=50)
    return jsonify(sample)



if __name__ == '__main__':
    app.run(debug=True)
