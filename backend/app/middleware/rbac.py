from app.dependencies import require_role

require_admin = require_role("admin")
require_creator = require_role("creator", "admin")
require_subscriber = require_role("subscriber")
