using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Fledge.Domain.Database.Migrations;

/// <inheritdoc />
public partial class _20261224142951_MoveListsIntoDatabase : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "GbifGenusKey",
            table: "Species",
            type: "character varying(20)",
            maxLength: 20,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "GbifKey",
            table: "Species",
            type: "character varying(20)",
            maxLength: 20,
            nullable: false,
            defaultValue: "");

        migrationBuilder.AlterColumn<string>(
            name: "OsmReference",
            table: "Reserves",
            type: "character varying(40)",
            maxLength: 40,
            nullable: true,
            oldClrType: typeof(string),
            oldType: "character varying(40)",
            oldMaxLength: 40);

        migrationBuilder.CreateTable(
            name: "Lookalikes",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                FirstId = table.Column<int>(type: "integer", nullable: false),
                SecondId = table.Column<int>(type: "integer", nullable: false),
                Note = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Lookalikes", x => x.Id);
                table.ForeignKey(
                    name: "FK_Lookalikes_Species_FirstId",
                    column: x => x.FirstId,
                    principalTable: "Species",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_Lookalikes_Species_SecondId",
                    column: x => x.SecondId,
                    principalTable: "Species",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "SeasonalSets",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Code = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                Name = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                Hint = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                Months = table.Column<List<int>>(type: "integer[]", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_SeasonalSets", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "StarterItems",
            columns: table => new
            {
                List = table.Column<int>(type: "integer", nullable: false),
                Key = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_StarterItems", x => new { x.List, x.Key });
            });

        migrationBuilder.CreateTable(
            name: "LookalikeChecks",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                LookalikeId = table.Column<int>(type: "integer", nullable: false),
                Position = table.Column<int>(type: "integer", nullable: false),
                What = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                First = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                Second = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_LookalikeChecks", x => x.Id);
                table.ForeignKey(
                    name: "FK_LookalikeChecks_Lookalikes_LookalikeId",
                    column: x => x.LookalikeId,
                    principalTable: "Lookalikes",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "SeasonalSetSpecies",
            columns: table => new
            {
                SeasonalSetId = table.Column<int>(type: "integer", nullable: false),
                SpeciesId = table.Column<int>(type: "integer", nullable: false),
                Position = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_SeasonalSetSpecies", x => new { x.SeasonalSetId, x.SpeciesId });
                table.ForeignKey(
                    name: "FK_SeasonalSetSpecies_SeasonalSets_SeasonalSetId",
                    column: x => x.SeasonalSetId,
                    principalTable: "SeasonalSets",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_SeasonalSetSpecies_Species_SpeciesId",
                    column: x => x.SpeciesId,
                    principalTable: "Species",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_LookalikeChecks_LookalikeId",
            table: "LookalikeChecks",
            column: "LookalikeId");

        migrationBuilder.CreateIndex(
            name: "IX_Lookalikes_FirstId_SecondId",
            table: "Lookalikes",
            columns: new[] { "FirstId", "SecondId" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Lookalikes_SecondId",
            table: "Lookalikes",
            column: "SecondId");

        migrationBuilder.CreateIndex(
            name: "IX_SeasonalSetSpecies_SpeciesId",
            table: "SeasonalSetSpecies",
            column: "SpeciesId");

        migrationBuilder.CreateIndex(
            name: "IX_SeasonalSets_Code",
            table: "SeasonalSets",
            column: "Code",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "LookalikeChecks");

        migrationBuilder.DropTable(
            name: "SeasonalSetSpecies");

        migrationBuilder.DropTable(
            name: "StarterItems");

        migrationBuilder.DropTable(
            name: "Lookalikes");

        migrationBuilder.DropTable(
            name: "SeasonalSets");

        migrationBuilder.DropColumn(
            name: "GbifGenusKey",
            table: "Species");

        migrationBuilder.DropColumn(
            name: "GbifKey",
            table: "Species");

        migrationBuilder.AlterColumn<string>(
            name: "OsmReference",
            table: "Reserves",
            type: "character varying(40)",
            maxLength: 40,
            nullable: false,
            defaultValue: "",
            oldClrType: typeof(string),
            oldType: "character varying(40)",
            oldMaxLength: 40,
            oldNullable: true);
    }
}
