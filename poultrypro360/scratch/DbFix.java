import java.sql.*;

public class DbFix {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/poultrypro360";
        String user = "postgres";
        String password = "password"; 

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            System.out.println("Connected to the database!");

            // 1. Audit Companies table
            System.out.println("\n--- Audit: Companies Table ---");
            DatabaseMetaData metaData = conn.getMetaData();
            ResultSet cols = metaData.getColumns(null, null, "companies", null);
            while (cols.next()) {
                System.out.println("Column: " + cols.getString("COLUMN_NAME") + " | Type: " + cols.getString("TYPE_NAME"));
            }

            // 2. Audit Users table
            System.out.println("\n--- Audit: Users Table ---");
            cols = metaData.getColumns(null, null, "users", null);
            while (cols.next()) {
                System.out.println("Column: " + cols.getString("COLUMN_NAME") + " | Type: " + cols.getString("TYPE_NAME"));
            }

            // 3. Audit Subscriptions table
            System.out.println("\n--- Audit: Subscriptions Table ---");
            cols = metaData.getColumns(null, null, "subscriptions", null);
            while (cols.next()) {
                System.out.println("Column: " + cols.getString("COLUMN_NAME") + " | Type: " + cols.getString("TYPE_NAME"));
            }

        } catch (SQLException e) {
            System.err.println("Database error: " + e.getMessage());
        }
    }
}
