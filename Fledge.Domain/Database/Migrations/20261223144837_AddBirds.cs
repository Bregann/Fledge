using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Fledge.Domain.Database.Migrations;

/// <inheritdoc />
public partial class _20261223144837_AddBirds : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTime>(
            name: "BirdsImportedAt",
            table: "Reserves",
            type: "timestamp with time zone",
            nullable: true);

        migrationBuilder.AddColumn<bool>(
            name: "BirdsIncludeSurroundings",
            table: "Reserves",
            type: "boolean",
            nullable: false,
            defaultValue: false);

        migrationBuilder.AddColumn<DateTime>(
            name: "BirdsRequestedAt",
            table: "Reserves",
            type: "timestamp with time zone",
            nullable: true);

        migrationBuilder.CreateTable(
            name: "BirdDatasets",
            columns: table => new
            {
                Key = table.Column<Guid>(type: "uuid", nullable: false),
                Title = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_BirdDatasets", x => x.Key);
            });

        migrationBuilder.CreateTable(
            name: "Species",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Code = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                Name = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                ScientificName = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                Tip = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                Description = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: false),
                IsSensitive = table.Column<bool>(type: "boolean", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Species", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "ReserveSpecies",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                ReserveId = table.Column<int>(type: "integer", nullable: false),
                SpeciesId = table.Column<int>(type: "integer", nullable: false),
                IsRegular = table.Column<bool>(type: "boolean", nullable: false),
                MonthlyFrequency = table.Column<int[]>(type: "integer[]", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ReserveSpecies", x => x.Id);
                table.ForeignKey(
                    name: "FK_ReserveSpecies_Reserves_ReserveId",
                    column: x => x.ReserveId,
                    principalTable: "Reserves",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_ReserveSpecies_Species_SpeciesId",
                    column: x => x.SpeciesId,
                    principalTable: "Species",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_ReserveSpecies_ReserveId_SpeciesId",
            table: "ReserveSpecies",
            columns: new[] { "ReserveId", "SpeciesId" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_ReserveSpecies_SpeciesId",
            table: "ReserveSpecies",
            column: "SpeciesId");

        migrationBuilder.CreateIndex(
            name: "IX_Species_Code",
            table: "Species",
            column: "Code",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "BirdDatasets");

        migrationBuilder.DropTable(
            name: "ReserveSpecies");

        migrationBuilder.DropTable(
            name: "Species");

        migrationBuilder.DropColumn(
            name: "BirdsImportedAt",
            table: "Reserves");

        migrationBuilder.DropColumn(
            name: "BirdsIncludeSurroundings",
            table: "Reserves");

        migrationBuilder.DropColumn(
            name: "BirdsRequestedAt",
            table: "Reserves");
    }
}
