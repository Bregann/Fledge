using System;
using Microsoft.EntityFrameworkCore.Migrations;
using NetTopologySuite.Geometries;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Fledge.Domain.Database.Migrations;

/// <inheritdoc />
public partial class _20261223140728_AddReserves : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterDatabase()
            .Annotation("Npgsql:PostgresExtension:postgis", ",,");

        migrationBuilder.CreateTable(
            name: "Reserves",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                OsmReference = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                Name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                County = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                Operator = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                Website = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                Location = table.Column<Point>(type: "geometry(Point, 4326)", nullable: false),
                Boundary = table.Column<MultiPolygon>(type: "geometry(MultiPolygon, 4326)", nullable: false),
                AreaHectares = table.Column<double>(type: "double precision", nullable: false),
                ImportedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Reserves", x => x.Id);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Reserves_OsmReference",
            table: "Reserves",
            column: "OsmReference",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Reserves");

        migrationBuilder.AlterDatabase()
            .OldAnnotation("Npgsql:PostgresExtension:postgis", ",,");
    }
}
