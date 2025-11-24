"""
Setup script for building VoiceAI as a standalone executable
"""

from setuptools import setup

APP_NAME = 'VoiceAI'
VERSION = '1.0.0'

setup(
    name=APP_NAME,
    version=VERSION,
    description='Modern Voice-Powered AI Assistant',
    author='Your Name',
    py_modules=['app'],
    install_requires=[
        'eel>=0.16.0',
    ],
    entry_points={
        'console_scripts': [
            'voiceai=app:main',
        ],
    },
)
