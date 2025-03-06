
-- CREATE TABLE FOR PERMISSIONS
CREATE TABLE IF NOT EXISTS `tblpermission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(255) NOT NULL,
  `Description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_e8bd4e13ba192e15479346d604` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8;

-- CREATE TABLE FOR ROLEWISE PERMISSIONS
CREATE TABLE IF NOT EXISTS `tblrolepermission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `roleId` int DEFAULT NULL,
  `permissionId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `role_id` (`roleId`),
  KEY `permission_id` (`permissionId`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8;

ALTER TABLE `maarkdb`.`tbltelco` 
ADD COLUMN `ApiKey` VARCHAR(250) NULL DEFAULT NULL AFTER `ModifiedBy`,
ADD COLUMN `Type` TINYINT(4) NULL DEFAULT 0 AFTER `ApiKey`,
ADD COLUMN `SubscriptionTitle` VARCHAR(200) NULL DEFAULT NULL AFTER `Type`,
ADD COLUMN `SubscriptionPackage` VARCHAR(50) NULL DEFAULT NULL AFTER `SubscriptionTitle`;

ALTER TABLE `maarkdb`.`tblappinfo` 
ADD COLUMN `BackColor` VARCHAR(100) NULL DEFAULT NULL AFTER `WebAppHeaderLogo`,
ADD COLUMN `ForeColor` VARCHAR(100) NULL DEFAULT NULL AFTER `BackColor`;

ALTER TABLE `maarkdb`.`tblgpsdevice` ADD COLUMN `idApp` INT(11) NULL DEFAULT NULL AFTER `Remark`;
UPDATE tblgpsdevice g JOIN tblappinfo a ON g.AppName = a.AppName SET g.idApp = a.id;

ALTER TABLE `maarkdb`.`tblvehicle` ADD COLUMN `idApp` INT NULL AFTER `Average`;
UPDATE `maarkdb`.`tblvehicle` v JOIN `maarkdb`.`tbluserinformation` u ON v.iduser = u.id SET v.idApp = u.idApp;

UPDATE `maarkdb`.`tblgpsdevice` G JOIN `maarkdb`.`tblsimdetails` S ON G.idSim = S.id SET G.TelCoID = S.idTelCo
where G.TelCoID is null;

-- REFER TO TELCOID IN SIMEDETAILS, NOT THE ONE IN tblgpsdevice

ALTER TABLE `maarkdb`.`tbluserinformation` 
ADD COLUMN `StateProvince` VARCHAR(100) NULL DEFAULT NULL AFTER `refreshToken`,
ADD COLUMN `City` VARCHAR(100) NULL DEFAULT NULL AFTER `StateProvince`;

ALTER TABLE `maarkdb`.`tblgpsdevice` 
ADD COLUMN `Country` VARCHAR(100) NULL DEFAULT NULL AFTER `idApp`,
ADD COLUMN `StateProvince` VARCHAR(100) NULL DEFAULT NULL AFTER `Country`,
ADD COLUMN `City` VARCHAR(100) NULL DEFAULT NULL AFTER `StateProvince`;

UPDATE `maarkdb`.`tblgpsdevice` G JOIN `maarkdb`.`tblcountrymgmt` S ON G.COUNTRYID = S.id SET G.COUNTRY = S.COUNTRY;

ALTER TABLE `maarkdb`.`tblsimdetails` 
ADD COLUMN `CreatedBy` VARCHAR(50) NULL DEFAULT NULL AFTER `SimAccount`,
ADD COLUMN `ModifiedDate` DATETIME NULL DEFAULT NULL AFTER `CreatedBy`,
ADD COLUMN `ModifiedBy` VARCHAR(50) NULL DEFAULT NULL AFTER `ModifiedDate`;


















-- -- CREATE TABLE FOR DELETED USERS HAVING NO APP
-- CREATE TABLE user_without_app AS 
-- select a.*
-- from tbluserinformation A 
-- left join tbluserinrole B on a.id=B.userID
-- left join tblrole C on B.roleid=C.id
-- where B.roleid=3 and (a.idApp is null OR A.idApp=0);

-- -- DELETE USERS WITHOUT APP FROM USERINTROLE AND USERINFORMATION
-- DELETE FROM tbluserinrole WHERE userId in (select id from user_without_app);
-- DELETE FROM tbluserinformation WHERE ID in (select id from user_without_app);





-- CREATE TABLE FOR DELETED USERS HAVING NO VEHICLE
CREATE TABLE user_without_vehicle AS 
select A.*,
(select count(*) from tblvehicle where iduser=A.id ) as vehicles
from tbluserinformation A
left join tbluserinrole B on a.id=B.userID
left join tblrole C on B.roleid=C.id
where B.roleid=3 having vehicles=0
order by 2;



