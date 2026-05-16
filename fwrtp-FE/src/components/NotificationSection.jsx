import { Clock, CheckCheck, Mail, MailOpen } from "lucide-react";

function NotificationsSection({ notifications, markRead }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const handleNotificationClick = (notification) => {
    if (!notification.seen) {
      markRead(notification.id);
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.seen);
  const readNotifications = notifications.filter((n) => n.seen);

  return (
    <div className="max-w-4xl mx-auto pb-24">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">Notifications</h2>
          <p className="text-sm text-gray-500 mt-1">
            {unreadNotifications.length} unread notification
            {unreadNotifications.length !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="divide-y divide-gray-200">
          {notifications.length === 0 ? (
            <div className="p-12 text-center">
              <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No notifications yet</p>
              <p className="text-gray-400 text-sm mt-2">
                We'll notify you when something important happens
              </p>
            </div>
          ) : (
            <>
              {unreadNotifications.length > 0 && (
                <div>
                  <div className="px-6 py-3 bg-blue-50">
                    <h3 className="text-sm font-semibold text-blue-900">New</h3>
                  </div>
                  {unreadNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className="p-6 hover:bg-gray-50 cursor-pointer transition-colors bg-blue-50 border-l-4 border-blue-500"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 mt-1">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <MailOpen className="w-5 h-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-gray-900">
                                {notification.type.replace("_", " ")}
                              </p>
                              <p className="text-sm text-gray-700 mt-1">
                                {notification.body}
                              </p>
                            </div>
                            <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-2"></div>
                          </div>
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(notification.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {readNotifications.length > 0 && (
                <div>
                  {unreadNotifications.length > 0 && (
                    <div className="px-6 py-3 bg-gray-50">
                      <h3 className="text-sm font-semibold text-gray-700">
                        Earlier
                      </h3>
                    </div>
                  )}
                  {readNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="p-6 hover:bg-gray-50 cursor-pointer transition-colors opacity-60"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 mt-1">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                            <CheckCheck className="w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-700">
                                {notification.type.replace("_", " ")}
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                {notification.body}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(notification.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default NotificationsSection;
