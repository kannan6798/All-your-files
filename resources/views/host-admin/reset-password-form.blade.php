<!DOCTYPE html>
<html>
<head>
    <title>Reset Host Admin Password</title>
    <style>
        * { box-sizing: border-box; margin:0; padding:0; font-family: Arial,sans-serif;}
        body { display:flex; justify-content:center; align-items:center; min-height:100vh; background:linear-gradient(135deg,#667eea,#764ba2); color:#333; }
        .card { background:#fff; padding:40px 30px; border-radius:12px; box-shadow:0 8px 20px rgba(0,0,0,0.2); width:100%; max-width:400px; text-align:center;}
        h2 { margin-bottom:24px; color:#333; }
        label { display:block; text-align:left; margin-bottom:6px; font-weight:bold; font-size:14px; color:#555; }
        input[type="password"] { width:100%; padding:10px 12px; margin-bottom:16px; border:1px solid #ccc; border-radius:8px; font-size:14px; transition:border-color 0.3s; }
        input[type="password"]:focus { border-color:#667eea; outline:none; }
        button { width:100%; padding:12px; background:linear-gradient(90deg,#667eea,#764ba2); border:none; color:#fff; font-weight:bold; font-size:16px; border-radius:8px; cursor:pointer; transition: transform 0.2s, box-shadow 0.2s; }
        button:hover { transform:translateY(-2px); box-shadow:0 6px 15px rgba(0,0,0,0.2); }
        button:active { transform:translateY(0); box-shadow:none; }
        .form-group { margin-bottom:16px; }
        .status { margin-bottom: 16px; color: green; font-weight: bold; text-align: center; }

        /* Toast styles */
        #toast {
            position: fixed;
            bottom: 20px;
            right: 20px;
            min-width: 200px;
            padding: 12px 20px;
            border-radius: 8px;
            color: #fff;
            font-weight: bold;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.4s, transform 0.4s;
            z-index: 1000;
        }
        #toast.show {
            opacity: 1;
            pointer-events: auto;
            transform: translateY(-10px);
        }
        #toast.success { background-color: #28a745; }
        #toast.error { background-color: #dc3545; }
    </style>
</head>
<body>
    <div class="card">
        <h2>Reset Password</h2>

        @if (session('status'))
            <div class="status">{{ session('status') }}</div>
        @endif

        <form id="resetForm" action="{{ url('/host-admin/reset-password-submit') }}" method="POST">
            @csrf
            <input type="hidden" name="token" value="{{ $token }}">
            <input type="hidden" name="admin_email" value="{{ $email }}">

            <div class="form-group">
                <label>New Password:</label>
                <input type="password" name="password" required>
            </div>

            <div class="form-group">
                <label>Confirm Password:</label>
                <input type="password" name="password_confirmation" required>
            </div>

            <button type="submit">Reset Password</button>
        </form>
    </div>

    <!-- Toast container -->
    <div id="toast"></div>

    <script>
        const form = document.getElementById('resetForm');
        const toast = document.getElementById('toast');

        function showToast(message, type = 'success') {
            toast.textContent = message;
            toast.className = `show ${type}`;
            setTimeout(() => {
                toast.className = '';
            }, 3000);
        }

        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log("Form submitted!");

            const formData = new FormData(form);
            const data = {
                token: formData.get('token'),
                admin_email: formData.get('admin_email'),
                password: formData.get('password'),
                password_confirmation: formData.get('password_confirmation'),
                _token: formData.get('_token')
            };

            console.log("Form data:", data);

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const result = await response.json();
                console.log("Server response:", result);

                if(result.success) {
                    showToast(result.message, 'success');
                    setTimeout(() => { window.location.href = '/'; }, 1500);
                } else {
                    showToast(result.message || "Error resetting password", 'error');
                }

            } catch (err) {
                console.error("Error:", err);
                showToast("Something went wrong. Check console.", 'error');
            }
        });
    </script>
</body>
</html>