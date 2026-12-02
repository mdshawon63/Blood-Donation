# Blood Donate & Request System

A practical Django web application for connecting blood donors with people who urgently need blood.

## Features

- User Registration
- User Login and Logout
- User Profile
- Profile Update
- Donor Profile
- Donor Create, Read, Update and Delete
- Donor Search
- Blood Group Filter
- Location Filter
- Availability Filter
- Blood Request
- Blood Request Create, Read, Update and Delete
- My Blood Requests
- Blood Request Search
- Blood Group Filter
- Location Filter
- Status Filter
- Request Status Update
- Pending / Fulfilled / Cancelled status
- Profile Picture Upload
- Django Admin Panel
- Bootstrap Responsive UI
- Django Messages
- Basic Form Validation

## Technologies

- Python
- Django
- SQLite
- HTML
- CSS
- Bootstrap
- JavaScript
- Pillow
- python-dotenv

## Project Structure

blood_donation/
│
├── manage.py
├── requirements.txt
├── .env
├── .gitignore
│
├── config/
│
├── accounts/
│
├── donors/
│
├── requests/
│
├── templates/
│   ├── accounts/
│   ├── donors/
│   ├── requests/
│   ├── base.html
│   └── home.html
│
├── static/
│   ├── css/
│   └── images/
│
└── media/

## Installation

Clone the repository:


git clone YOUR_GITHUB_REPOSITORY_URL

Go to the project directory:

cd blood_donation

Create virtual environment:

python -m venv venv

Activate virtual environment on Windows:

.\venv\Scripts\Activate.ps1

Install dependencies:

pip install -r requirements.txt

Create a `.env` file:

SECRET_KEY=your-secret-key
DEBUG=True

Run migrations:

python manage.py migrate

Create superuser:

python manage.py createsuperuser

Run the development server:

python manage.py runserver

Open:

http://127.0.0.1:8000/

Admin panel:

http://127.0.0.1:8000/admin/

## Main Pages

### Home

/


### Donors


/donors/


### Create Donor Profile

/donors/create/


### Blood Requests


/requests/

### Create Blood Request


/requests/create/


### My Requests

/requests/my/


### Login


/login/


### Register


/register/

### Profile

/profile/


## Validation

The application validates:

* Required fields
* Blood group choices
* Bangladeshi phone number format
* Positive number of blood bags
* Required date cannot be in the past
* Last donation date cannot be in the future
* Donor ownership
* Blood request ownership

## Security

* CSRF protection
* Login required for protected actions
* User ownership restrictions
* `.env` excluded from Git
* Database excluded from Git
* Virtual environment excluded from Git

## Future Improvements

* Blood compatibility system
* Email notifications
* Donor request/response system
* Pagination
* AJAX search
* Advanced dashboard
* Emergency request priority
* Email/SMS notification
* Deployment

## Author

Md Shawon Sikdar

## Course

Full Stack Web Development with Python, Django, React & AI



