-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: localhost    Database: poultrypro360_db
-- ------------------------------------------------------
-- Server version	8.0.41

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `action` enum('CREATE','DELETE','EXPORT','IMPORT','LOGIN','LOGOUT','UPDATE','VIEW') NOT NULL,
  `changed_fields` text,
  `description` varchar(255) DEFAULT NULL,
  `entity_id` bigint NOT NULL,
  `entity_name` varchar(255) NOT NULL,
  `ip_address` varchar(255) DEFAULT NULL,
  `new_values` text,
  `old_values` text,
  `session_id` varchar(255) DEFAULT NULL,
  `timestamp` datetime(6) NOT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=84 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,'CREATE',NULL,'Entity created',7,'Purchase','0:0:0:0:0:0:0:1','{\"id\":7,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":null,\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":[2025,9,10,14,2,27,203914400],\"updatedAt\":[2025,9,10,14,2,27,203914400],\"payments\":null,\"expenses\":null,\"balance\":12000.0}',NULL,'67AE3E8FCFE2545AC9FB39039AEEA375','2025-09-10 14:02:27.260579','PostmanRuntime/7.46.0',NULL,NULL),(3,'CREATE',NULL,'Entity created',19,'Purchase','0:0:0:0:0:0:0:1','{\"id\":19,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":null,\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":[2025,9,10,14,21,36,247054800],\"updatedAt\":[2025,9,10,14,21,36,247054800],\"payments\":null,\"expenses\":null,\"balance\":12000.0}',NULL,'C5B9D386BE7C6A774563E82BF82093DB','2025-09-10 14:21:36.247055','PostmanRuntime/7.46.0',NULL,NULL),(4,'DELETE',NULL,'Entity deleted',6,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'86DD04B6BCC359839665B822AFA47AA4','2025-09-10 14:35:03.686958','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(5,'CREATE',NULL,'Entity created',20,'Purchase','0:0:0:0:0:0:0:1','{\"id\":20,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":2,\"vendorName\":null,\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":150,\"totalWeight\":1500.0,\"avgWeightPerChick\":null,\"ratePerUnit\":92.0,\"mortalityCount\":3,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":[2025,9,10,14,36,54,918287400],\"updatedAt\":[2025,9,10,14,36,54,918287400],\"payments\":null,\"expenses\":null,\"balance\":null}',NULL,'EC688F47971F900CB3EA9157DA912A7E','2025-09-10 14:36:54.924294','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(6,'CREATE',NULL,'Entity created',1,'Vehicle','0:0:0:0:0:0:0:1','{\"id\":1,\"vehicleNumber\":\"MH14LC5177\",\"driverName\":null,\"driverContact\":null,\"vehicleType\":null,\"capacity\":null,\"isActive\":true,\"remarks\":null,\"createdAt\":null,\"updatedAt\":null}',NULL,'D04F0D72D136B77DF45D70978B282A9A','2025-09-10 15:52:28.056663','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(7,'CREATE',NULL,'Entity created',21,'Purchase','0:0:0:0:0:0:0:1','{\"id\":21,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":null,\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":null,\"ratePerUnit\":90.0,\"mortalityCount\":0,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":[2025,9,10,15,53,15,603630500],\"updatedAt\":[2025,9,10,15,53,15,603630500],\"payments\":null,\"expenses\":null,\"balance\":null}',NULL,'8817B3D93929DC6982D8EB0726D6F6BE','2025-09-10 15:53:15.606630','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(8,'CREATE',NULL,'Entity created',22,'Purchase','0:0:0:0:0:0:0:1','{\"id\":22,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":null,\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":[2025,9,10,15,53,33,363584900],\"updatedAt\":[2025,9,10,15,53,33,363584900],\"payments\":null,\"expenses\":null,\"balance\":12000.0}',NULL,'B8F10552205F62A4A6523B29D81D8E36','2025-09-10 15:53:33.366587','PostmanRuntime/7.46.0',NULL,NULL),(9,'CREATE',NULL,'Entity created',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":3,\"vendorName\":null,\"vehicleId\":1,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":null,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":[2025,9,10,15,59,22,339782300],\"updatedAt\":[2025,9,10,15,59,22,339782300],\"payments\":null,\"expenses\":null,\"balance\":null}',NULL,'A7FB57C2EA2F6BB0227D3E749FFE2E41','2025-09-10 15:59:22.342613','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(10,'DELETE',NULL,'Entity deleted',7,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'7C7C872E70C97E6F2A8F7DC26C2E6755','2025-09-10 17:11:36.516978','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(11,'UPDATE',NULL,'Entity updated',22,'Purchase','0:0:0:0:0:0:0:1','{\"id\":22,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":\"Green Valley Poultry Farm\",\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,10,17,34,50,666928200],\"payments\":[],\"expenses\":[],\"balance\":12000.0}',NULL,'BE7A336ADF5F0917C7FEA88ABC822692','2025-09-10 17:34:50.674318','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(12,'UPDATE',NULL,'Entity updated',22,'Purchase','0:0:0:0:0:0:0:1','{\"id\":22,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":\"Green Valley Poultry Farm\",\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,10,17,35,36,429928700],\"payments\":[],\"expenses\":[],\"balance\":12000.0}',NULL,'2C84F1391CE04D306F44FBE70EB5F9E5','2025-09-10 17:35:36.432947','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(13,'UPDATE',NULL,'Entity updated',22,'Purchase','0:0:0:0:0:0:0:1','{\"id\":22,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":\"Green Valley Poultry Farm\",\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,10,18,12,16,423709300],\"payments\":[],\"expenses\":[],\"balance\":12000.0}',NULL,'42DCA8832140D350588990D747D5C116','2025-09-10 18:12:16.427057','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(14,'UPDATE',NULL,'Entity updated',22,'Purchase','0:0:0:0:0:0:0:1','{\"id\":22,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":\"Green Valley Poultry Farm\",\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,10,18,12,51,175317000],\"payments\":[],\"expenses\":[],\"balance\":12000.0}',NULL,'FFCE78B8F658FE5E35289B04FC3D2860','2025-09-10 18:12:51.178521','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(15,'CREATE',NULL,'Entity created',2,'Vehicle','0:0:0:0:0:0:0:1','{\"id\":2,\"vehicleNumber\":\"MH12QP0845\",\"driverName\":null,\"driverContact\":null,\"vehicleType\":null,\"capacity\":null,\"isActive\":true,\"remarks\":null,\"createdAt\":null,\"updatedAt\":null}',NULL,'31A499D0C0A184D9358749BF1B0B001D','2025-09-10 18:15:34.262757','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(16,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":null,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,10,18,16,14,675608700],\"payments\":[],\"expenses\":[],\"balance\":null}',NULL,'2E2AFD2887366C943D45CFFCD6EA41FC','2025-09-10 18:16:14.678288','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(17,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":null,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,10,18,22,10,403048400],\"payments\":[],\"expenses\":[],\"balance\":null}',NULL,'E64E967F305C916D0A520A401B3F6FFF','2025-09-10 18:22:10.406266','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(18,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":null,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,9,17,12,414416900],\"payments\":[],\"expenses\":[],\"balance\":null}',NULL,'F1E93D1E9A824DF40B9B2619E14F1B22','2025-09-11 09:17:12.430052','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(19,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"vehicleId\":1,\"vehicleNumber\":\"MH14LC5177\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,9,24,3,495678400],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'39557EAEA67892FDE2FA34776219ECF9','2025-09-11 09:24:03.503715','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(20,'CREATE',NULL,'Entity created',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,10,18,30],\"vendorId\":2,\"vendorName\":null,\"vehicleId\":2,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":null,\"ratePerUnit\":120.0,\"mortalityCount\":8,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":[2025,9,11,9,28,53,965558700],\"updatedAt\":[2025,9,11,9,28,53,965558700],\"payments\":null,\"expenses\":null,\"balance\":null}',NULL,'DE1A9D34CD998E83B83DEA275F687B6F','2025-09-11 09:28:53.968650','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(21,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,9,29,11,394919200],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'B15AA2BD7E5BA26FAFAA83FFE32F00DB','2025-09-11 09:29:11.398152','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(22,'CREATE',NULL,'Entity created',25,'Purchase','0:0:0:0:0:0:0:1','{\"id\":25,\"purchaseDate\":[2025,9,10,18,30],\"vendorId\":1,\"vendorName\":null,\"companyName\":null,\"vehicleId\":2,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":999.9,\"avgWeightPerChick\":null,\"ratePerUnit\":90.0,\"mortalityCount\":7,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":[2025,9,11,9,37,21,599567200],\"updatedAt\":[2025,9,11,9,37,21,599567200],\"payments\":null,\"expenses\":null,\"balance\":null}',NULL,'48CAC8AFA63DB51F7C05BB8F1427AB28','2025-09-11 09:37:21.675121','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(23,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":null,\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,9,39,46,880065500],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'5472F6061D500F8C591FFA6317E35062','2025-09-11 09:39:46.892064','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(24,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,9,46,8,582740800],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'90CAFD9D26AE0FBB9918D499EBCCF5C6','2025-09-11 09:46:08.582741','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(25,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,18,30],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,9,50,22,50799100],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'47D4C8B93759876A1CCF389103496AA6','2025-09-11 09:50:22.055289','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(26,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,18,30],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,10,49,12,127076900],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'A55EFD9A6B5F70B3C8497D9D00019379','2025-09-11 10:49:12.127077','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(27,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,10,18,30],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,7,23,118130600],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'16831396E081749FC322AFED0D10DDC2','2025-09-11 11:07:23.124072','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(28,'DELETE',NULL,'Entity deleted',22,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'D1308E512EEFD3E02F2CC9092AE8C111','2025-09-11 11:13:23.196940','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(29,'DELETE',NULL,'Entity deleted',20,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'7ECB30A7A642A40EA1A53922A7A5ECF3','2025-09-11 11:13:25.631834','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(30,'DELETE',NULL,'Entity deleted',21,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'AD2251D6110001002D9D4761405052AC','2025-09-11 11:13:28.164912','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(31,'DELETE',NULL,'Entity deleted',19,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'9D147327F7A5562645956121EAD77414','2025-09-11 11:13:30.971412','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(32,'DELETE',NULL,'Entity deleted',25,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'B76FDC0A69EA4D6DE907F0618B2D5B65','2025-09-11 11:13:36.171070','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(33,'CREATE',NULL,'Entity created',26,'Purchase','0:0:0:0:0:0:0:1','{\"id\":26,\"purchaseDate\":[2025,9,10,18,30],\"vendorId\":1,\"vendorName\":null,\"companyName\":\"PREMIUM\",\"vehicleId\":1,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":null,\"ratePerUnit\":94.99,\"mortalityCount\":5,\"totalAmount\":null,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":[2025,9,11,11,14,37,720198700],\"updatedAt\":[2025,9,11,11,14,37,721204700],\"payments\":null,\"expenses\":null,\"balance\":null}',NULL,'B0422C7F1D5B34AD46C4EC63162528B1','2025-09-11 11:14:37.727069','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(34,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,9,18,30],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,21,13,79685000],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'82ADBE05F7EA89299A7924D605D2806C','2025-09-11 11:21:13.083696','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(35,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,8,18,30],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,24,12,167751600],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'8790C4487D798917CDE47EDCB38DC1EA','2025-09-11 11:24:12.173950','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(36,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,18,30],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,24,25,735218600],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'8D099EBCC6C2DEE265A555A65ABBC45A','2025-09-11 11:24:25.739278','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(37,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,34,12,724892100],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'8A2D24DD4E06103004D5086FD932D5AF','2025-09-11 11:34:12.741022','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(38,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,34,26,13110400],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'A9F0288E9A72710D6513030EB7DFF39F','2025-09-11 11:34:26.021103','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(39,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,35,28,523627500],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'13001FB36766CD0D2CDCEABA33A7520D','2025-09-11 11:35:28.531644','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(40,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,36,4,645951300],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'D914C37A9BE4E64B7927C145EDD4B3DB','2025-09-11 11:36:04.653951','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(41,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":0,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":899998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,38,25,13871600],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'6810390C9507E17FCCA2281861BDF468','2025-09-11 11:38:25.018469','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(42,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,11,38,59,493696200],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'11E6828303251E5A8BD2797E223C805D','2025-09-11 11:38:59.501696','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(43,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,6,11,709509600],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'6DEAB323E842EC190355D99D36B81A31','2025-09-11 12:06:11.726101','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(44,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,8,55,652710200],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'8449E37FB733475E810818A85E685BF9','2025-09-11 12:08:55.663523','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(45,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,20,22,641651900],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'3269DAE74AE8190FACFCFFD0E9091C9D','2025-09-11 12:20:22.656678','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(46,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":10.0,\"ratePerUnit\":120.0,\"mortalityCount\":8,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":12000.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,28,10,373047300],\"payments\":[],\"expenses\":[],\"balance\":12000.0}',NULL,'AC4CB3DA29C821A13019590261B10AEA','2025-09-11 12:28:10.377048','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(47,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,33,2,692966300],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'405F2063A2E82D67F413F2F555B30A1D','2025-09-11 12:33:02.694162','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(48,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,38,21,429872800],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'5A1FA9BC3D2F4ECA5285A3DA01AE4CA5','2025-09-11 12:38:21.442873','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(49,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,41,14,886478700],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'1222CD0154FA5C8A173F919DF3F01C7B','2025-09-11 12:41:14.889995','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(50,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":100000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,42,24,542474300],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'595CCB74A02158D9ABB169B72238A728','2025-09-11 12:42:24.545475','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(51,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"PREMIUM\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":500000.0,\"balanceAmount\":799998.2,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,43,23,45000900],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'8A9D7F4A8B29AFCB5B55D250F011722D','2025-09-11 12:43:23.050005','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(52,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"PREMIUM\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":500000.0,\"balanceAmount\":399998.2,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,12,51,40,750500400],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'07EFA4F94A5AC27759843ADD3C94EF79','2025-09-11 12:51:40.753503','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(53,'DELETE',NULL,'Entity deleted',26,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'38FD06D62B3106910AB18EF6E61E0E93','2025-09-11 12:55:49.982754','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(54,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"PREMIUM\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":500000.0,\"balanceAmount\":399998.2,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,13,55,2,570411000],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'DF404F2EC0591923D51C3A83404BE6D1','2025-09-11 13:55:02.586047','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(55,'CREATE',NULL,'Entity created',27,'Purchase','0:0:0:0:0:0:0:1','{\"id\":27,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":null,\"companyName\":null,\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":[2025,9,11,14,30,6,362467600],\"updatedAt\":[2025,9,11,14,30,6,362467600],\"payments\":null,\"expenses\":null,\"balance\":12000.0}',NULL,'8584C1A4E4AFA30941485EAFD1BEF1D9','2025-09-11 14:30:06.413214','PostmanRuntime/7.46.0',NULL,NULL),(56,'CREATE',NULL,'Entity created',5,'Vendor','0:0:0:0:0:0:0:1','{\"id\":5,\"name\":\"Vendor Name\",\"contactPerson\":\"John Doe\",\"phone\":\"1234567890\",\"address\":\"123 Vendor St.\",\"gstNumber\":\"GST12345\",\"paymentTerms\":null,\"createdAt\":[2025,9,11,14,36,10,458646300],\"updatedAt\":[2025,9,11,14,36,10,458646300],\"vendorPayments\":null}',NULL,'DE5343D069C28A6270CC875597C7DB98','2025-09-11 14:36:10.498945','PostmanRuntime/7.46.0',NULL,NULL),(57,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,7,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"PREMIUM\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":500000.0,\"balanceAmount\":399998.2,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,14,45,53,935943000],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'0BFD130301027A9A564D03789902324D','2025-09-11 14:45:53.944072','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(58,'CREATE',NULL,'Entity created',6,'Vendor','0:0:0:0:0:0:0:1','{\"id\":6,\"name\":\"Sheetal Trading\",\"contactPerson\":\"Sharayu\",\"phone\":\"8970988881\",\"address\":\"Flat No 66/ C- 14\",\"gstNumber\":\"\",\"paymentTerms\":\"Net 30\",\"createdAt\":[2025,9,11,15,3,37,137079500],\"updatedAt\":[2025,9,11,15,3,37,137079500],\"vendorPayments\":null}',NULL,'DBA2390024348257A3A62021D5FF2A29','2025-09-11 15:03:37.219717','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(59,'UPDATE',NULL,'Entity updated',6,'Vendor','0:0:0:0:0:0:0:1','{\"id\":6,\"name\":\"Sheetal Trading\",\"contactPerson\":\"Sharayu\",\"phone\":\"8970988881\",\"address\":\"Flat No 66/ C- 14\",\"gstNumber\":\"GST123456789311\",\"paymentTerms\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,15,21,7,587278300],\"vendorPayments\":[]}',NULL,'460B1F72FCD7A01DD0686765F27BF135','2025-09-11 15:21:07.617081','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(60,'UPDATE',NULL,'Entity updated',27,'Purchase','0:0:0:0:0:0:0:1','{\"id\":27,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":\"Green Valley Poultry Farm\",\"companyName\":null,\"vehicleId\":1,\"vehicleNumber\":\"MH14LC5177\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.8,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,16,8,56,153656300],\"payments\":[],\"expenses\":[],\"balance\":12000.0}',NULL,'AED3E02BC943DF4F336ED09A814CA19C','2025-09-11 16:08:56.159661','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(61,'CREATE',NULL,'Entity created',28,'Purchase','0:0:0:0:0:0:0:1','{\"id\":28,\"purchaseDate\":[2025,9,11,0,0],\"vendorId\":2,\"vendorName\":null,\"companyName\":\"\",\"vehicleId\":1,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":10.0,\"ratePerUnit\":94.0,\"mortalityCount\":0,\"totalAmount\":9400.0,\"tcsAmount\":null,\"paidAmount\":1000.0,\"balanceAmount\":8400.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":[2025,9,11,16,29,41,75395900],\"updatedAt\":[2025,9,11,16,29,41,75395900],\"payments\":null,\"expenses\":null,\"balance\":9400.0}',NULL,'BDF0BE794FCC9CC84EF98DBDCE41819B','2025-09-11 16:29:41.100789','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(62,'UPDATE',NULL,'Entity updated',1,'Vehicle','0:0:0:0:0:0:0:1','{\"id\":1,\"vehicleNumber\":\"MH14LC5177\",\"driverName\":\"Neeraj Gavde\",\"driverContact\":\"9146326337\",\"vehicleType\":\"Bike\",\"capacity\":null,\"isActive\":true,\"remarks\":null,\"createdAt\":null,\"updatedAt\":null}',NULL,'2E75ED79F33B59C6FA4FF1E0C4C698EF','2025-09-11 16:37:40.189521','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(63,'UPDATE',NULL,'Entity updated',27,'Purchase','0:0:0:0:0:0:0:1','{\"id\":27,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":\"Green Valley Poultry Farm\",\"companyName\":null,\"vehicleId\":1,\"vehicleNumber\":\"MH14LC5177\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.8,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":12000.0,\"balanceAmount\":0.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,11,17,31,59,935578300],\"payments\":[],\"expenses\":[],\"balance\":12000.0}',NULL,'152540C37CBD3A6C53FA68930BBA0252','2025-09-11 17:31:59.940942','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(64,'UPDATE',NULL,'Entity updated',23,'Purchase','0:0:0:0:0:0:0:1','{\"id\":23,\"purchaseDate\":[2025,9,11,0,0],\"vendorId\":3,\"vendorName\":\"Mountain View Farms\",\"companyName\":\"PREMIUM\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":90,\"totalWeight\":1000.0,\"avgWeightPerChick\":11.11,\"ratePerUnit\":9999.98,\"mortalityCount\":9,\"totalAmount\":899998.2,\"tcsAmount\":null,\"paidAmount\":500000.0,\"balanceAmount\":399998.2,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,12,11,15,29,36576900],\"payments\":[],\"expenses\":[],\"balance\":899998.2}',NULL,'62ED073053E5985764B0D3507D75E41C','2025-09-12 11:15:29.067954','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(65,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":10.0,\"ratePerUnit\":120.0,\"mortalityCount\":8,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":12000.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,12,11,15,52,263613200],\"payments\":[],\"expenses\":[],\"balance\":12000.0}',NULL,'DE736A56C60F92332BF8346B5B80CB3B','2025-09-12 11:15:52.267803','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(66,'CREATE',NULL,'Entity created',1,'VendorPayment','0:0:0:0:0:0:0:1','{\"id\":1,\"vendorId\":null,\"paymentDate\":[2025,9,12,0,0],\"paymentAmount\":1000.0,\"paymentMode\":\"CASH\",\"referenceNumber\":\"\",\"remarks\":\"\",\"createdAt\":[2025,9,12,12,11,24,541595600],\"updatedAt\":[2025,9,12,12,11,24,541595600]}',NULL,'6DB1B91281E80479945F8B1D42B35189','2025-09-12 12:11:24.574814','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(67,'CREATE',NULL,'Entity created',2,'VendorPayment','0:0:0:0:0:0:0:1','{\"id\":2,\"vendorId\":null,\"paymentDate\":[2025,9,12,0,0],\"paymentAmount\":1000.0,\"paymentMode\":\"CASH\",\"referenceNumber\":\"\",\"remarks\":\"\",\"createdAt\":[2025,9,12,12,17,23,647034900],\"updatedAt\":[2025,9,12,12,17,23,647034900]}',NULL,'28BF4D7FF4B334B28E82B279807DB811','2025-09-12 12:17:23.647035','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(68,'CREATE',NULL,'Entity created',3,'VendorPayment','0:0:0:0:0:0:0:1','{\"id\":3,\"vendorId\":null,\"paymentDate\":[2025,9,12,0,0],\"paymentAmount\":1000.0,\"paymentMode\":\"CHEQUE\",\"referenceNumber\":\"\",\"remarks\":\"\",\"createdAt\":[2025,9,12,12,38,20,867514600],\"updatedAt\":[2025,9,12,12,38,20,867514600]}',NULL,'590527CF5951919E19FB6AAB8A379B5B','2025-09-12 12:38:20.895160','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(69,'CREATE',NULL,'Entity created',4,'VendorPayment','0:0:0:0:0:0:0:1','{\"id\":4,\"vendorId\":null,\"paymentDate\":[2025,9,12,0,0],\"paymentAmount\":2000.0,\"paymentMode\":\"BANK_TRANSFER\",\"referenceNumber\":\"\",\"remarks\":\"\",\"createdAt\":[2025,9,12,13,3,30,896944200],\"updatedAt\":[2025,9,12,13,3,30,896944200]}',NULL,'B0B522BDD0CE31703AD52E0497F89198','2025-09-12 13:03:30.963272','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(70,'CREATE',NULL,'Entity created',5,'VendorPayment','0:0:0:0:0:0:0:1','{\"id\":5,\"vendorId\":3,\"paymentDate\":[2025,9,12,0,0],\"paymentAmount\":3000.0,\"paymentMode\":\"BANK_TRANSFER\",\"referenceNumber\":\"\",\"remarks\":\"\",\"createdAt\":[2025,9,12,13,19,23,947646400],\"updatedAt\":[2025,9,12,13,19,23,947646400]}',NULL,'8FA89F9763E698CAC235616777918129','2025-09-12 13:19:23.979891','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(71,'DELETE',NULL,'Entity deleted',27,'Purchase','0:0:0:0:0:0:0:1',NULL,NULL,'DC01E40F0839E2BBC89BB58CBFDD520C','2025-09-12 13:31:58.688342','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(72,'CREATE',NULL,'Entity created',29,'Purchase','0:0:0:0:0:0:0:1','{\"id\":29,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":1,\"vendorName\":null,\"companyName\":\"PREMIUM\",\"vehicleId\":1,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":150,\"totalWeight\":2000.0,\"avgWeightPerChick\":13.33,\"ratePerUnit\":66.0,\"mortalityCount\":10,\"totalAmount\":9900.0,\"tcsAmount\":null,\"paidAmount\":1000.0,\"balanceAmount\":8900.0,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":[2025,9,12,13,58,19,870672500],\"updatedAt\":[2025,9,12,13,58,19,870672500],\"payments\":null,\"expenses\":null,\"balance\":9900.0}',NULL,'A6A13D9D856C7030EEEF86D5F9A5E359','2025-09-12 13:58:19.875673','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(73,'CREATE',NULL,'Entity created',30,'Purchase','0:0:0:0:0:0:0:1','{\"id\":30,\"purchaseDate\":[2025,9,11,0,0],\"vendorId\":2,\"vendorName\":null,\"companyName\":\"\",\"vehicleId\":1,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":10.0,\"ratePerUnit\":94.0,\"mortalityCount\":0,\"totalAmount\":9400.0,\"tcsAmount\":null,\"paidAmount\":1000.0,\"balanceAmount\":8400.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":[2025,9,12,15,55,49,457112300],\"updatedAt\":[2025,9,12,15,55,49,457112300],\"payments\":null,\"expenses\":null,\"balance\":9400.0}',NULL,'3B015394ABB61BF3411D42A81BD3FA55','2025-09-12 15:55:49.497330','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(74,'CREATE',NULL,'Entity created',31,'Purchase','0:0:0:0:0:0:0:1','{\"id\":31,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":null,\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":10.0,\"ratePerUnit\":120.0,\"mortalityCount\":8,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":12000.0,\"paymentStatus\":\"PAID\",\"invoicePath\":null,\"createdAt\":[2025,9,12,16,22,31,326104800],\"updatedAt\":[2025,9,12,16,22,31,326104800],\"payments\":null,\"expenses\":null,\"balance\":12000.0}',NULL,'ED261153B1B024BE5B318ACBD419A6A7','2025-09-12 16:22:31.360538','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(75,'CREATE',NULL,'Entity created',32,'Purchase','0:0:0:0:0:0:0:1','{\"id\":32,\"purchaseDate\":[2025,9,11,0,0],\"vendorId\":2,\"vendorName\":null,\"companyName\":\"\",\"vehicleId\":1,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":1000.0,\"avgWeightPerChick\":10.0,\"ratePerUnit\":94.0,\"mortalityCount\":0,\"totalAmount\":9400.0,\"tcsAmount\":null,\"paidAmount\":1000.0,\"balanceAmount\":8400.0,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"createdAt\":[2025,9,12,16,22,43,162973300],\"updatedAt\":[2025,9,12,16,22,43,162973300],\"payments\":null,\"expenses\":null,\"balance\":9400.0}',NULL,'5FB0CA80BBF5BFE7A9280884B9B69067','2025-09-12 16:22:43.165979','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(76,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":883,\"totalWeight\":2662.6,\"avgWeightPerChick\":3.02,\"ratePerUnit\":56.0,\"mortalityCount\":8,\"totalAmount\":149105.6,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":149105.6,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,13,9,55,32,786774800],\"payments\":[],\"expenses\":[],\"balance\":149105.6}',NULL,'3B6C4C77A1AEB0762ADC92E44C489F83','2025-09-13 09:55:32.802610','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(77,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":883,\"totalWeight\":2662.6,\"avgWeightPerChick\":3.02,\"ratePerUnit\":56.0,\"mortalityCount\":8,\"totalAmount\":149105.6,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":149105.6,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"createdAt\":null,\"updatedAt\":[2025,9,13,10,20,54,166063200],\"payments\":[],\"expenses\":[],\"balance\":149105.6}',NULL,'EAA5945EA5AC4D7E9964F0F5F1CF1B52','2025-09-13 10:20:54.174529','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(78,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":883,\"totalWeight\":2662.6,\"avgWeightPerChick\":3.02,\"ratePerUnit\":56.0,\"mortalityCount\":8,\"totalAmount\":149105.6,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":149105.6,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"notes\":null,\"createdAt\":null,\"updatedAt\":[2025,9,13,10,27,1,105678100],\"payments\":[],\"expenses\":[],\"balance\":149105.6}',NULL,'9C287FB8D8897D74C1E0EDC0C32A0035','2025-09-13 10:27:01.113331','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(79,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":883,\"totalWeight\":2662.6,\"avgWeightPerChick\":3.02,\"ratePerUnit\":56.0,\"mortalityCount\":8,\"totalAmount\":149105.6,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":149105.6,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"notes\":null,\"createdAt\":null,\"updatedAt\":[2025,9,13,10,31,48,348354500],\"payments\":[],\"expenses\":[],\"balance\":149105.6}',NULL,'61C07FA42966228C9E5517BBC4F4C166','2025-09-13 10:31:48.362386','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(80,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":883,\"totalWeight\":2662.6,\"avgWeightPerChick\":3.02,\"ratePerUnit\":56.0,\"mortalityCount\":8,\"totalAmount\":149105.6,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":149105.6,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"notes\":null,\"createdAt\":null,\"updatedAt\":[2025,9,13,10,37,15,57556800],\"payments\":[],\"expenses\":[],\"balance\":149105.6}',NULL,'B614CE4B27A394797FD547A7F922F0E0','2025-09-13 10:37:15.060939','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(81,'CREATE',NULL,'Entity created',33,'Purchase','0:0:0:0:0:0:0:1','{\"id\":33,\"purchaseDate\":[2025,9,10,0,0],\"vendorId\":1,\"vendorName\":null,\"companyName\":null,\"vehicleId\":null,\"vehicleNumber\":null,\"sourceFarm\":\"Shinde Traders\",\"quantity\":100,\"totalWeight\":180.5,\"avgWeightPerChick\":1.81,\"ratePerUnit\":120.0,\"mortalityCount\":2,\"totalAmount\":12000.0,\"tcsAmount\":null,\"paidAmount\":5000.0,\"balanceAmount\":7000.0,\"paymentStatus\":\"PARTIAL\",\"invoicePath\":null,\"notes\":null,\"createdAt\":[2025,9,13,10,39,10,269746500],\"updatedAt\":[2025,9,13,10,39,10,269746500],\"payments\":null,\"expenses\":null,\"balance\":12000.0}',NULL,'2B66D3B353BA6CB8237FC15C0ABCEEAE','2025-09-13 10:39:10.272748','PostmanRuntime/7.46.0',NULL,NULL),(82,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":883,\"totalWeight\":2662.6,\"avgWeightPerChick\":3.02,\"ratePerUnit\":56.0,\"mortalityCount\":8,\"totalAmount\":149105.6,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":149105.6,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"notes\":null,\"createdAt\":null,\"updatedAt\":[2025,9,13,10,45,40,961953500],\"payments\":[],\"expenses\":[],\"balance\":149105.6}',NULL,'54E68AAA723C7595D4D7003E53E21047','2025-09-13 10:45:40.980824','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL),(83,'UPDATE',NULL,'Entity updated',24,'Purchase','0:0:0:0:0:0:0:1','{\"id\":24,\"purchaseDate\":[2025,9,12,0,0],\"vendorId\":2,\"vendorName\":\"Sunrise Chicken Co.\",\"companyName\":\"SUGUNA\",\"vehicleId\":2,\"vehicleNumber\":\"MH12QP0845\",\"sourceFarm\":\"Shinde Traders\",\"quantity\":883,\"totalWeight\":2662.6,\"avgWeightPerChick\":3.02,\"ratePerUnit\":56.0,\"mortalityCount\":8,\"totalAmount\":149105.6,\"tcsAmount\":null,\"paidAmount\":0.0,\"balanceAmount\":149105.6,\"paymentStatus\":\"PENDING\",\"invoicePath\":null,\"notes\":\"note\",\"createdAt\":null,\"updatedAt\":[2025,9,13,10,47,11,88268800],\"payments\":[],\"expenses\":[],\"balance\":149105.6}',NULL,'A3D5CBD33699ED1E81A0DCF8623B21D0','2025-09-13 10:47:11.104733','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',NULL,NULL);
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_payments`
--

DROP TABLE IF EXISTS `customer_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_payments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) DEFAULT NULL,
  `payment_amount` double NOT NULL,
  `payment_date` datetime(6) NOT NULL,
  `payment_mode` varchar(255) DEFAULT NULL,
  `reference_number` varchar(255) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `customer_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKxc521vx929xnd26fu3dr6scf` (`customer_id`),
  CONSTRAINT `FKxc521vx929xnd26fu3dr6scf` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_payments`
--

LOCK TABLES `customer_payments` WRITE;
/*!40000 ALTER TABLE `customer_payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `customer_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address` varchar(255) DEFAULT NULL,
  `contact_person` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `gst_number` varchar(255) DEFAULT NULL,
  `is_active` bit(1) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `payment_terms` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expense_categories`
--

DROP TABLE IF EXISTS `expense_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expense_categories` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `category_name` varchar(255) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `is_active` bit(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK5qt9heagk4n3h2d9vrv4800sb` (`category_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expense_categories`
--

LOCK TABLES `expense_categories` WRITE;
/*!40000 ALTER TABLE `expense_categories` DISABLE KEYS */;
/*!40000 ALTER TABLE `expense_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expenses`
--

DROP TABLE IF EXISTS `expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expenses` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `amount` double NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `description` varchar(255) NOT NULL,
  `expense_date` datetime(6) NOT NULL,
  `receipt_path` varchar(255) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `category_id` bigint NOT NULL,
  `purchase_id` bigint DEFAULT NULL,
  `sale_id` bigint DEFAULT NULL,
  `vehicle_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKg7aulw52en8nct0mjq8uut03q` (`category_id`),
  KEY `FKo43xjnlds31979rpmeeiqi5yl` (`purchase_id`),
  KEY `FKh5njwujf1q2frqg6jwgdrd86k` (`sale_id`),
  KEY `FK5n5te603nt2t2hgs719qxhgqk` (`vehicle_id`),
  CONSTRAINT `FK5n5te603nt2t2hgs719qxhgqk` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`),
  CONSTRAINT `FKg7aulw52en8nct0mjq8uut03q` FOREIGN KEY (`category_id`) REFERENCES `expense_categories` (`id`),
  CONSTRAINT `FKh5njwujf1q2frqg6jwgdrd86k` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`),
  CONSTRAINT `FKo43xjnlds31979rpmeeiqi5yl` FOREIGN KEY (`purchase_id`) REFERENCES `purchase` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expenses`
--

LOCK TABLES `expenses` WRITE;
/*!40000 ALTER TABLE `expenses` DISABLE KEYS */;
/*!40000 ALTER TABLE `expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `file_attachments`
--

DROP TABLE IF EXISTS `file_attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `file_attachments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  `entity_id` bigint NOT NULL,
  `entity_type` varchar(255) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `file_size` bigint DEFAULT NULL,
  `file_type` varchar(255) DEFAULT NULL,
  `original_file_name` varchar(255) NOT NULL,
  `uploaded_at` datetime(6) NOT NULL,
  `uploaded_by` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `file_attachments`
--

LOCK TABLES `file_attachments` WRITE;
/*!40000 ALTER TABLE `file_attachments` DISABLE KEYS */;
/*!40000 ALTER TABLE `file_attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mortality_tracking`
--

DROP TABLE IF EXISTS `mortality_tracking`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mortality_tracking` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `estimated_loss` decimal(10,2) DEFAULT NULL,
  `mortality_count` int NOT NULL,
  `mortality_reason` varchar(255) DEFAULT NULL,
  `record_date` datetime(6) NOT NULL,
  `remarks` text,
  `stage` enum('CUSTOMER_END','FARM','LOADING','TRANSPORT','UNLOADING') NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `purchase_id` bigint DEFAULT NULL,
  `sale_id` bigint DEFAULT NULL,
  `vehicle_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK1t5e2bbvs2e9jbjrwfnmmc2h1` (`purchase_id`),
  KEY `FKnxpiowaidu2a18q3xp7m0u6bn` (`sale_id`),
  KEY `FKq86hadhfdu6vnv0kdsi7chjph` (`vehicle_id`),
  CONSTRAINT `FK1t5e2bbvs2e9jbjrwfnmmc2h1` FOREIGN KEY (`purchase_id`) REFERENCES `purchase` (`id`),
  CONSTRAINT `FKnxpiowaidu2a18q3xp7m0u6bn` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`),
  CONSTRAINT `FKq86hadhfdu6vnv0kdsi7chjph` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mortality_tracking`
--

LOCK TABLES `mortality_tracking` WRITE;
/*!40000 ALTER TABLE `mortality_tracking` DISABLE KEYS */;
/*!40000 ALTER TABLE `mortality_tracking` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase`
--

DROP TABLE IF EXISTS `purchase`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `avg_weight_per_chick` double DEFAULT NULL,
  `balance_amount` double DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `invoice_path` varchar(255) DEFAULT NULL,
  `mortality_count` int DEFAULT NULL,
  `paid_amount` double DEFAULT NULL,
  `payment_status` enum('PAID','PARTIAL','PENDING') DEFAULT NULL,
  `purchase_date` datetime(6) DEFAULT NULL,
  `quantity` int DEFAULT NULL,
  `rate_per_unit` double DEFAULT NULL,
  `source_farm` varchar(255) DEFAULT NULL,
  `total_amount` double DEFAULT NULL,
  `total_weight` double DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `vehicle_id` bigint DEFAULT NULL,
  `vendor_id` bigint DEFAULT NULL,
  `company_name` varchar(255) DEFAULT NULL,
  `notes` text,
  `shrinkage` double DEFAULT NULL,
  `shrinkage_amount` double DEFAULT NULL,
  `lifting` double DEFAULT NULL,
  `pune_rate` double DEFAULT NULL,
  `pune_district_rate` double DEFAULT NULL,
  `vehicle_filling_date` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK1ngp2x2rs7eo95w6b181upx0y` (`vehicle_id`),
  KEY `FKjl17pcx27nu0uul784vqla9f` (`vendor_id`),
  CONSTRAINT `FK1ngp2x2rs7eo95w6b181upx0y` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`),
  CONSTRAINT `FKjl17pcx27nu0uul784vqla9f` FOREIGN KEY (`vendor_id`) REFERENCES `vendor` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase`
--

LOCK TABLES `purchase` WRITE;
/*!40000 ALTER TABLE `purchase` DISABLE KEYS */;
INSERT INTO `purchase` VALUES (23,11.11,399998.2,NULL,NULL,9,500000,'PARTIAL','2025-09-11 00:00:00.000000',90,9999.98,'Shinde Traders',899998.2,1000,'2025-09-12 11:15:29.036577',2,3,'PREMIUM',NULL),(24,3.02,149105.6,NULL,NULL,8,0,'PENDING','2025-09-12 00:00:00.000000',883,56,'Shinde Traders',149105.6,2662.6,'2025-09-13 10:47:11.088269',2,2,'SUGUNA','note'),(28,10,8400,'2025-09-11 16:29:41.075396',NULL,0,1000,'PENDING','2025-09-11 00:00:00.000000',100,94,'Shinde Traders',9400,1000,'2025-09-11 16:29:41.075396',1,2,'',NULL),(29,13.33,8900,'2025-09-12 13:58:19.870673',NULL,10,1000,'PARTIAL','2025-09-12 00:00:00.000000',150,66,'Shinde Traders',9900,2000,'2025-09-12 13:58:19.870673',1,1,'PREMIUM',NULL),(30,10,8400,'2025-09-12 15:55:49.457112',NULL,0,1000,'PENDING','2025-09-11 00:00:00.000000',100,94,'Shinde Traders',9400,1000,'2025-09-12 15:55:49.457112',1,2,'',NULL),(31,10,12000,'2025-09-12 16:22:31.326105',NULL,8,0,'PAID','2025-09-12 00:00:00.000000',100,120,'Shinde Traders',12000,1000,'2025-09-12 16:22:31.326105',2,2,'SUGUNA',NULL),(32,10,8400,'2025-09-12 16:22:43.162973',NULL,0,1000,'PENDING','2025-09-11 00:00:00.000000',100,94,'Shinde Traders',9400,1000,'2025-09-12 16:22:43.162973',1,2,'',NULL),(33,1.81,7000,'2025-09-13 10:39:10.269747',NULL,2,5000,'PARTIAL','2025-09-10 00:00:00.000000',100,120,'Shinde Traders',12000,180.5,'2025-09-13 10:39:10.269747',NULL,1,NULL,NULL);
/*!40000 ALTER TABLE `purchase` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_payment`
--

DROP TABLE IF EXISTS `purchase_payment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_payment` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `amount_paid` double DEFAULT NULL,
  `mode` enum('BANK_TRANSFER','CASH','ONLINE','UPI') DEFAULT NULL,
  `payment_date` datetime(6) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `transaction_ref` varchar(255) DEFAULT NULL,
  `purchase_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKrrg7ebhwt2fl8trl4r0iow0aa` (`purchase_id`),
  CONSTRAINT `FKrrg7ebhwt2fl8trl4r0iow0aa` FOREIGN KEY (`purchase_id`) REFERENCES `purchase` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_payment`
--

LOCK TABLES `purchase_payment` WRITE;
/*!40000 ALTER TABLE `purchase_payment` DISABLE KEYS */;
/*!40000 ALTER TABLE `purchase_payment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_invoice`
--

DROP TABLE IF EXISTS `sale_invoice`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_invoice` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `invoice_path` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_invoice`
--

LOCK TABLES `sale_invoice` WRITE;
/*!40000 ALTER TABLE `sale_invoice` DISABLE KEYS */;
/*!40000 ALTER TABLE `sale_invoice` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_payments`
--

DROP TABLE IF EXISTS `sale_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_payments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) DEFAULT NULL,
  `payment_amount` double NOT NULL,
  `payment_date` datetime(6) NOT NULL,
  `payment_mode` varchar(255) DEFAULT NULL,
  `reference_number` varchar(255) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `sale_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKe7xb7mroghqarotk8c0rryqgm` (`sale_id`),
  CONSTRAINT `FKe7xb7mroghqarotk8c0rryqgm` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_payments`
--

LOCK TABLES `sale_payments` WRITE;
/*!40000 ALTER TABLE `sale_payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `sale_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales`
--

DROP TABLE IF EXISTS `sales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `avg_weight_per_item` double DEFAULT NULL,
  `balance_amount` double DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `invoice_path` varchar(255) DEFAULT NULL,
  `mortality_count` int DEFAULT NULL,
  `paid_amount` double DEFAULT NULL,
  `payment_status` enum('PAID','PARTIAL','PENDING') DEFAULT NULL,
  `quantity` int NOT NULL,
  `rate_per_unit` double NOT NULL,
  `sale_amount` double NOT NULL,
  `sale_date` datetime(6) NOT NULL,
  `total_weight` double DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `customer_id` bigint NOT NULL,
  `sale_invoice_id` bigint DEFAULT NULL,
  `vehicle_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK7mgthcshccjp1x0lav3wlcu4r` (`sale_invoice_id`),
  KEY `FKd94vrikapjd2ews1k4lb71sfg` (`customer_id`),
  KEY `FKd69s0kv44jmy02lpdnnmp47r0` (`vehicle_id`),
  CONSTRAINT `FK2fgepgkqwnp3h8di3a26bd58u` FOREIGN KEY (`sale_invoice_id`) REFERENCES `sale_invoice` (`id`),
  CONSTRAINT `FKd69s0kv44jmy02lpdnnmp47r0` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`),
  CONSTRAINT `FKd94vrikapjd2ews1k4lb71sfg` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales`
--

LOCK TABLES `sales` WRITE;
/*!40000 ALTER TABLE `sales` DISABLE KEYS */;
/*!40000 ALTER TABLE `sales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `full_name` varchar(255) NOT NULL,
  `is_account_non_expired` bit(1) NOT NULL,
  `is_account_non_locked` bit(1) NOT NULL,
  `is_active` bit(1) NOT NULL,
  `is_credentials_non_expired` bit(1) NOT NULL,
  `last_login` datetime(6) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `role` enum('ACCOUNTANT','ADMIN','STAFF') NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `username` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKr43af9ap4edm43mmtq01oddj6` (`username`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'2025-09-10 11:28:03.778664','SYSTEM','admin@poultrypro360.com','System Administrator',_binary '',_binary '',_binary '',_binary '','2025-09-13 11:06:52.668749','$2a$10$Fq/Zu59Zrfr4d2DDuTWQguq3tujgo7e6alcCUqs3VH7SJ48dg5gYW',NULL,'ADMIN','2025-09-13 11:06:52.668749','admin'),(2,'2025-09-10 11:28:03.949202','SYSTEM','accountant@poultrypro360.com','Finance Manager',_binary '',_binary '',_binary '',_binary '',NULL,'$2a$10$UsbMACY12DhgmckkIrDVoe4qrAaZpZnUR2papTBTT1iigig.T6WfK',NULL,'ACCOUNTANT','2025-09-10 11:28:03.949202','accountant'),(3,'2025-09-10 11:28:04.071285','SYSTEM','staff@poultrypro360.com','Data Entry Staff',_binary '',_binary '',_binary '',_binary '',NULL,'$2a$10$H4YtBAABRZkmAf/5ZaFqWObLxuBtig5qxY07joZHxS8Mqkmi6GOFi',NULL,'STAFF','2025-09-10 11:28:04.071285','staff');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehicles`
--

DROP TABLE IF EXISTS `vehicles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vehicles` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `capacity` double DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `driver_contact` varchar(255) DEFAULT NULL,
  `driver_name` varchar(255) DEFAULT NULL,
  `is_active` bit(1) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `vehicle_number` varchar(255) NOT NULL,
  `vehicle_type` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKpy3agdr9g5molxe2mj30p9i8i` (`vehicle_number`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehicles`
--

LOCK TABLES `vehicles` WRITE;
/*!40000 ALTER TABLE `vehicles` DISABLE KEYS */;
INSERT INTO `vehicles` VALUES (1,NULL,NULL,'9146326337','Neeraj Gavde',_binary '',NULL,NULL,'MH14LC5177','Bike'),(2,NULL,NULL,NULL,NULL,_binary '',NULL,NULL,'MH12QP0845',NULL);
/*!40000 ALTER TABLE `vehicles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor`
--

DROP TABLE IF EXISTS `vendor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendor` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address` varchar(255) DEFAULT NULL,
  `contact_person` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `gst_number` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `payment_terms` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor`
--

LOCK TABLES `vendor` WRITE;
/*!40000 ALTER TABLE `vendor` DISABLE KEYS */;
INSERT INTO `vendor` VALUES (1,'123 Farm Road, Green Valley, CA 90210','John Smith','2025-09-10 11:28:04.087286','GST123456789','Green Valley Poultry Farm','30 days','+1-555-0101','2025-09-10 11:28:04.087286'),(2,'456 Poultry Lane, Sunrise City, TX 75001','Sarah Johnson','2025-09-10 11:28:04.096003','GST987654321','Sunrise Chicken Co.','15 days','+1-555-0102','2025-09-10 11:28:04.096003'),(3,'789 Mountain Road, Denver, CO 80201','Mike Wilson','2025-09-10 11:28:04.103514','GST456789123','Mountain View Farms','45 days','+1-555-0103','2025-09-10 11:28:04.103514'),(4,'321 Ocean Drive, Miami, FL 33101','Lisa Brown','2025-09-10 11:28:04.111789','GST789123456','Coastal Poultry Supply','30 days','+1-555-0104','2025-09-10 11:28:04.111789'),(5,'123 Vendor St.','John Doe','2025-09-11 14:36:10.458646','GST12345','Vendor Name',NULL,'1234567890','2025-09-11 14:36:10.458646'),(6,'Flat No 66/ C- 14','Sharayu',NULL,'GST123456789311','Sheetal Trading',NULL,'8970988881','2025-09-11 15:21:07.587278');
/*!40000 ALTER TABLE `vendor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_payment`
--

DROP TABLE IF EXISTS `vendor_payment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendor_payment` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) DEFAULT NULL,
  `payment_amount` double NOT NULL,
  `payment_date` datetime(6) NOT NULL,
  `payment_mode` varchar(255) DEFAULT NULL,
  `reference_number` varchar(255) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `vendor_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKlog8w6phgd1mtmw63vrg7mhca` (`vendor_id`),
  CONSTRAINT `FKlog8w6phgd1mtmw63vrg7mhca` FOREIGN KEY (`vendor_id`) REFERENCES `vendor` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_payment`
--

LOCK TABLES `vendor_payment` WRITE;
/*!40000 ALTER TABLE `vendor_payment` DISABLE KEYS */;
INSERT INTO `vendor_payment` VALUES (1,'2025-09-12 12:11:24.541596',1000,'2025-09-12 00:00:00.000000','CASH','','','2025-09-12 12:11:24.541596',NULL),(2,'2025-09-12 12:17:23.647035',1000,'2025-09-12 00:00:00.000000','CASH','','','2025-09-12 12:17:23.647035',NULL),(3,'2025-09-12 12:38:20.867515',1000,'2025-09-12 00:00:00.000000','CHEQUE','','','2025-09-12 12:38:20.867515',NULL),(4,'2025-09-12 13:03:30.896944',2000,'2025-09-12 00:00:00.000000','BANK_TRANSFER','','','2025-09-12 13:03:30.896944',NULL),(5,'2025-09-12 13:19:23.947646',3000,'2025-09-12 00:00:00.000000','BANK_TRANSFER','','','2025-09-12 13:19:23.947646',3);
/*!40000 ALTER TABLE `vendor_payment` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-09-13 11:08:32
